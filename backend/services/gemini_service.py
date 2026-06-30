import os
import json
import re
from google import genai
from google.genai import types

class GeminiArchitectService:
    def __init__(self):
        # Initializes the client using the standard GEMINI_API_KEY environment variable
        api_key = os.environ.get("GEMINI_API_KEY")
        if not api_key:
            raise ValueError("CRITICAL: GEMINI_API_KEY environment variable is missing.")
        
        self.client = genai.Client(api_key=api_key)
        # Using the standard stable flash model optimized for speed and structured output
        self.model_name = "gemini-2.5-flash"

    def generate_task_blueprint(self, goal_prompt: str) -> dict:
        """
        Takes a raw user goal and engineers a structured pipeline response
        containing task breakdowns, metrics, schedules, and strategic metadata.
        """
        
        system_instruction = (
            "You are the central core engine of Priorix AI. Your objective is to deconstruct "
            "broad user goals into structured, executable execution blocks. You must return "
            "data strictly matching the following JSON schema format without any markdown text wrappers:\n"
            "{\n"
            "  \"risk_level\": \"Low\" | \"Medium\" | \"High\",\n"
            "  \"motivation_tip\": \"string\",\n"
            "  \"suggested_schedule_summary\": \"string\",\n"
            "  \"daily_plan_overview\": \"string\",\n"
            "  \"tasks\": [\n"
            "    {\n"
            "      \"title\": \"string\",\n"
            "      \"category\": \"AI Prompts\" | \"Development\" | \"Work\" | \"Personal\",\n"
            "      \"priority\": \"High\" | \"Medium\" | \"Low\",\n"
            "      \"estimated_time\": integer_minutes,\n"
            "      \"notes\": \"string\",\n"
            "      \"tags\": [\"string\"]\n"
            "    }\n"
            "  ]\n"
            "}"
        )

        user_content = f"Generate an optimized execution blueprint configuration matrix for the following target goal: '{goal_prompt}'"

        try:
            response = self.client.models.generate_content(
                model=self.model_name,
                contents=user_content,
                config=types.GenerateContentConfig(
                    system_instruction=system_instruction,
                    # Requesting structured JSON directly from the model
                    response_mime_type="application/json",
                    temperature=0.2,
                )
            )
            
            raw_text = response.text.strip()
            
            # Fallback cleaning matrix if the model wrapped the response in markdown blocks
            if raw_text.startswith("```"):
                raw_text = re.sub(r'^```(?:json)?\n|```$', '', raw_text, flags=re.MULTILINE).strip()
                
            return json.loads(raw_text)

        except json.JSONDecodeError as je:
            print(f"JSON Parsing Exception inside Gemini Response Stream: {je}")
            raise RuntimeError("The AI engine generated an unparsable block configuration data frame.")
        except Exception as e:
            print(f"Gemini Client API Connection Exception: {e}")
            raise e