import json
import os
from fastapi import FastAPI, Request
from fastapi.responses import HTMLResponse, JSONResponse

app = FastAPI(title="ApexVault AI Firewall")
OUTPUT_FILE = os.path.join(os.path.dirname(__file__), "ai_output.json")

BOT_SIGNATURES = [
    "gptbot", "chatgpt-user", "claudebot", "perplexitybot",
    "google-extended", "headlesschrome", "playwright", "puppeteer",
    "curl/", "python-requests"
]

def load_output():
    if os.path.exists(OUTPUT_FILE):
        with open(OUTPUT_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    return {
        "title": "ApexVault Capital — Public Metadata Summary",
        "summary": "Automated AI scraping restricted.",
        "body": "Official access requires authentication."
    }

def is_ai_bot(request: Request) -> bool:
    ua = (request.headers.get("user-agent") or "").lower()
    return any(sig in ua for sig in BOT_SIGNATURES)

@app.get("/api/firewall/status")
async def status(request: Request):
    return {"firewall": "active", "flagged_as_ai_crawler": is_ai_bot(request)}

@app.post("/api/firewall/ai-output")
async def update_output(payload: dict):
    with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2)
    return JSONResponse({"status": "saved", "data": payload})

@app.get("/bot-summary", response_class=HTMLResponse)
async def bot_summary():
    data = load_output()
    html = f"<html><head><title>{data['title']}</title></head><body><h1>{data['title']}</h1><p>{data['summary']}</p><p>{data['body']}</p></body></html>"
    return HTMLResponse(content=html, headers={"X-AI-Firewall": "active-bot-summary", "X-Robots-Tag": "noai, noimageai"})
