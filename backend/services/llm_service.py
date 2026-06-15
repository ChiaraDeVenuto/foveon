import os
import httpx
from dotenv import load_dotenv

load_dotenv()

GITHUB_TOKEN = os.getenv("GITHUB_TOKEN", "")
MODEL = os.getenv("GITHUB_MODEL", "gpt-4o-mini")
MOCK_MODE = os.getenv("MOCK_MODE", "true").lower() == "true"

API_URL = "https://models.inference.ai.azure.com/chat/completions"


async def call_llm(system_prompt: str, user_prompt: str, temperature: float = 0.3) -> str:
    if MOCK_MODE or not GITHUB_TOKEN:
        return ""

    headers = {
        "Authorization": f"Bearer {GITHUB_TOKEN}",
        "Content-Type": "application/json",
    }
    payload = {
        "model": MODEL,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
        "temperature": temperature,
    }

    async with httpx.AsyncClient(timeout=30) as client:
        resp = await client.post(API_URL, headers=headers, json=payload)
        resp.raise_for_status()
        data = resp.json()
        return data["choices"][0]["message"]["content"]
