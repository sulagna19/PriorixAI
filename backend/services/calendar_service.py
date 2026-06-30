import os
from datetime import datetime, timedelta
from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build

class CalendarSyncService:
    def __init__(self, oauth_token: str):
        """Initializes the calendar engine using the user's OAuth2 credential token."""
        self.creds = Credentials(token=oauth_token)
        self.service = build('calendar', 'v3', credentials=self.creds)

    def fetch_upcoming_events(self, max_results=10) -> list:
        """Reads upcoming agenda lines from the primary calendar."""
        now = datetime.utcnow().isoformat() + 'Z'
        events_result = self.service.events().list(
            calendarId='primary', timeMin=now,
            maxResults=max_results, singleEvents=True,
            orderBy='startTime'
        ).execute()
        
        events = events_result.get('items', [])
        parsed_events = []
        for e in events:
            parsed_events.append({
                "id": e.get('id'),
                "summary": e.get('summary', 'Untitled Event'),
                "start": e.get('start', {}).get('dateTime') or e.get('start', {}).get('date'),
                "end": e.get('end', {}).get('dateTime') or e.get('end', {}).get('date'),
                "link": e.get('htmlLink')
            })
        return parsed_events

    def add_calendar_event(self, summary: str, description: str, start_dt: datetime, duration_minutes: int) -> dict:
        """Commits a brand new event block straight to the primary calendar tracking system."""
        end_dt = start_dt + timedelta(minutes=duration_minutes)
        
        event_body = {
            'summary': summary,
            'description': description,
            'start': {'dateTime': start_dt.isoformat(), 'timeZone': 'UTC'},
            'end': {'dateTime': end_dt.isoformat(), 'timeZone': 'UTC'},
            'reminders': {'useDefault': True}
        }
        
        created_event = self.service.events().insert(calendarId='primary', body=event_body).execute()
        return created_event

    def discover_free_time_blocks(self, days_ahead=3) -> list:
        """
        Queries Google FreeBusy matrix API layer across working hours (09:00 - 17:00 UTC) 
        to isolate open processing windows.
        """
        now = datetime.utcnow()
        end_window = now + timedelta(days=days_ahead)
        
        fb_request = {
            "timeMin": now.isoformat() + 'Z',
            "timeMax": end_window.isoformat() + 'Z',
            "items": [{"id": "primary"}]
        }
        
        fb_response = self.service.freebusy().query(body=fb_request).execute()
        busy_slots = fb_response.get('calendars', {}).get('primary', {}).get('busy', [])
        
        # Simple sliding window parsing loop to establish gaps within working ranges
        free_slots = []
        current_check = datetime(now.year, now.month, now.day, 9, 0) # Start working hour index anchor
        if current_check < now:
            current_check = now + timedelta(hours=1)
            
        for day in range(days_ahead):
            work_start = datetime(current_check.year, current_check.month, current_check.day, 9, 0) + timedelta(days=day)
            work_end = datetime(current_check.year, current_check.month, current_check.day, 17, 0) + timedelta(days=day)
            
            # Filter blocks that overlap this day's work scope
            day_busy = []
            for slot in busy_slots:
                s_time = datetime.fromisoformat(slot['start'].replace('Z', ''))
                e_time = datetime.fromisoformat(slot['end'].replace('Z', ''))
                if s_time < work_end and e_time > work_start:
                    day_busy.append((max(s_time, work_start), min(e_time, work_end)))
                    
            # Identify gaps between busy sequences
            cursor = work_start
            for b_start, b_end in sorted(day_busy):
                if (b_start - cursor).total_seconds() >= 1800: # Min 30 min window clear check
                    free_slots.append({"start": cursor.isoformat(), "end": b_start.isoformat()})
                cursor = max(cursor, b_end)
                
            if (work_end - cursor).total_seconds() >= 1800:
                free_slots.append({"start": cursor.isoformat(), "end": work_end.isoformat()})
                
        return free_slots