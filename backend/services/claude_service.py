import anthropic
import base64
import json
import os
import re
from pathlib import Path
from dotenv import load_dotenv

load_dotenv()

client = anthropic.Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))


def encode_image(image_path: str) -> tuple[str, str]:
    path = Path(image_path)
    ext = path.suffix.lower()
    media_map = {".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp"}
    media_type = media_map.get(ext, "image/png")
    with open(image_path, "rb") as f:
        return base64.standard_b64encode(f.read()).decode("utf-8"), media_type


ANALYSIS_PROMPT = """You are an expert technical analyst. Analyze this trading chart and provide a structured JSON response.

Identify ALL of the following technical elements visible in the chart:
- Overall trend direction
- Support and resistance levels (price values if visible, otherwise describe zones)
- RSI reading and signal (overbought/oversold/neutral)
- Fibonacci retracement levels if applicable
- Two trading scenarios: bullish AND bearish with realistic probability estimates (must sum to 100%)
- Key price zones to watch
- A concise trading summary

Respond ONLY with valid JSON in this exact structure:
{
  "trend": "bullish|bearish|sideways",
  "bullish_scenario": "Detailed description of the bullish case",
  "bullish_probability": 65,
  "bullish_target": "target price or zone",
  "bearish_scenario": "Detailed description of the bearish case",
  "bearish_probability": 35,
  "bearish_target": "target price or zone",
  "support_levels": ["level1", "level2"],
  "resistance_levels": ["level1", "level2"],
  "rsi_value": "estimated value or range",
  "rsi_signal": "overbought|oversold|neutral",
  "fibonacci_levels": ["0.382 at price", "0.618 at price"],
  "key_zones": ["zone description 1", "zone description 2"],
  "summary": "2-3 sentence actionable summary for a trader",
  "trader_style_hint": "scalper|day_trader|swing_trader"
}"""


def analyze_chart(image_path: str, user_profile: dict | None = None) -> dict:
    image_data, media_type = encode_image(image_path)

    profile_context = ""
    if user_profile and user_profile.get("trading_style") != "unknown":
        profile_context = f"\n\nUser profile: {user_profile['trading_style']} trader with {user_profile['experience_level']} experience. Tailor your analysis accordingly."

    message = client.messages.create(
        model="claude-sonnet-4-6",
        max_tokens=1500,
        messages=[
            {
                "role": "user",
                "content": [
                    {
                        "type": "image",
                        "source": {
                            "type": "base64",
                            "media_type": media_type,
                            "data": image_data,
                        },
                    },
                    {
                        "type": "text",
                        "text": ANALYSIS_PROMPT + profile_context,
                    },
                ],
            }
        ],
    )

    raw = message.content[0].text.strip()

    json_match = re.search(r"\{[\s\S]*\}", raw)
    if json_match:
        return json.loads(json_match.group())

    return json.loads(raw)
