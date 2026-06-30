import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

document.addEventListener('DOMContentLoaded', () => {
    const auth = getAuth();
    let currentUid = null;

    const agendaSink = document.getElementById('live-agenda-display-box');
    const slotsSink = document.getElementById('free-slots-display-box');
    const btnAutoSchedule = document.getElementById('btn-trigger-autoschedule');

    onAuthStateChanged(auth, (user) => {
        if (user) {
            currentUid = user.uid;
            synchronizeCalendarInterfaces();
        } else {
            window.location.href = "/login";
        }
    });

    async function synchronizeCalendarInterfaces() {
        fetchAgendaTimeline();
        fetchSuggestedGaps();
    }

    async function fetchAgendaTimeline() {
        try {
            const res = await fetch('/api/calendar/events');
            if (!res.ok) throw new Error("Could not parse schedule metadata maps.");
            const events = await res.json();
            
            agendaSink.innerHTML = events.length ? '' : '<p class="text-secondary">No current upcoming markers encountered.</p>';
            events.forEach(event => {
                const card = document.createElement('div');
                card.className = 'event-agenda-card';
                card.innerHTML = `
                    <div class="event-details-block">
                        <h5>${event.summary}</h5>
                        <span><i class="fa-regular fa-clock"></i> ${new Date(event.start).toLocaleString()}</span>
                    </div>
                    <a href="${event.link}" target="_blank" class="btn-icon-op" style="color: var(--color-primary);"><i class="fa-solid fa-arrow-up-right-from-square"></i></a>
                `;
                agendaSink.appendChild(card);
            });
        } catch (err) {
            agendaSink.innerHTML = `<p style="color:red; font-size:0.85rem;">Authentication or data synchronization error.</p>`;
        }
    }

    async function fetchSuggestedGaps() {
        try {
            const res = await fetch('/api/calendar/free-slots');
            if (!res.ok) return;
            const slots = await res.json();

            slotsSink.innerHTML = slots.length ? '' : '<p class="text-secondary">No optimized working range apertures clear.</p>';
            slots.forEach(slot => {
                const div = document.createElement('div');
                div.className = 'free-gap-card';
                div.innerHTML = `
                    <i class="fa-regular fa-calendar-plus"></i>
                    <div>
                        <strong>Available Window Block</strong><br>
                        <span style="font-size:0.75rem;">${new Date(slot.start).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} - ${new Date(slot.end).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                    </div>
                `;
                slotsSink.appendChild(div);
            });
        } catch (e) { console.error(e); }
    }

    btnAutoSchedule.addEventListener('click', async () => {
        btnAutoSchedule.disabled = true;
        btnAutoSchedule.innerHTML = `<i class="fa-solid fa-circle-notch fa-spin"></i> Aligning Vectors...`;
        
        try {
            const res = await fetch('/api/calendar/auto-schedule', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({ user_id: currentUid })
            });
            const result = await res.json();
            
            if (result.success) {
                alert(`Successfully mapped and committed ${result.scheduled_count} tasks straight to your Google Calendar workflow blocks!`);
                synchronizeCalendarInterfaces();
            } else {
                alert(`No structural improvements could be committed: ${result.message}`);
            }
        } catch (err) {
            alert("Encountered cross-origin optimization errors processing targets.");
        } finally {
            btnAutoSchedule.disabled = false;
            btnAutoSchedule.innerHTML = `<i class="fa-solid fa-bolt-lightning"></i> AI Auto-Schedule Matrix`;
        }
    });
});