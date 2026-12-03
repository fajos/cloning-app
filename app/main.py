import os
from fastapi import FastAPI, Request, HTTPException, Body, Query
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from fastapi.responses import HTMLResponse, JSONResponse, StreamingResponse
from pydantic import BaseModel, Field
from typing import Optional, Dict, Any
import uvicorn

from app.services.video_service import VideoService
from app.services.ai_service import AIService
from app.services.docx_service import DocxService
from app.services.niche_service import NicheService

app = FastAPI(
    title="TubeClone AI",
    description="Automated 12-State YouTube Channel Clone, Dynamic Niche Discovery & Script Engine",
    version="3.3.0"
)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(BASE_DIR)

# Load local .env file if present (for local development outside Vercel)
_env_path = os.path.join(ROOT_DIR, ".env")
if os.path.isfile(_env_path):
    try:
        with open(_env_path, "r", encoding="utf-8") as _ef:
            for _line in _ef:
                _line = _line.strip()
                if _line and not _line.startswith("#") and "=" in _line:
                    _k, _v = _line.split("=", 1)
                    _k = _k.strip()
                    _v = _v.strip().strip('"').strip("'")
                    if _k and _k not in os.environ and _v:
                        os.environ[_k] = _v
    except Exception:
        pass

app.mount("/static", StaticFiles(directory=os.path.join(BASE_DIR, "static")), name="static")
templates = Jinja2Templates(directory=os.path.join(BASE_DIR, "templates"))


def _clean_env(name: str) -> str:
    return (os.getenv(name, "") or "").strip().strip('"').strip("'")


def _resolve_provider_and_key(requested_provider: Optional[str], client_api_key: Optional[str] = "") -> tuple[str, str]:
    """
    Resolves AI provider & API key from client override or backend env vars,
    automatically falling back to whichever key (DEEPSEEK_API_KEY or GEMINI_API_KEY) is configured.
    """
    provider = (requested_provider or "deepseek").strip().lower()
    if provider not in ("deepseek", "gemini"):
        provider = "deepseek"

    client_key = (client_api_key or "").strip()
    if client_key:
        return provider, client_key

    primary_var = "DEEPSEEK_API_KEY" if provider == "deepseek" else "GEMINI_API_KEY"
    primary_key = _clean_env(primary_var)
    if primary_key:
        return provider, primary_key

    # Auto-fallback to the other provider if only one env var is set in Vercel / server
    fallback_provider = "gemini" if provider == "deepseek" else "deepseek"
    fallback_var = "GEMINI_API_KEY" if fallback_provider == "gemini" else "DEEPSEEK_API_KEY"
    fallback_key = _clean_env(fallback_var)
    if fallback_key:
        return fallback_provider, fallback_key

    return provider, ""


class AnalyzeRequest(BaseModel):
    youtube_url: str = Field(..., description="Video URL or Channel URL")
    ai_provider: Optional[str] = Field("deepseek", description="AI Provider e.g. deepseek or gemini")
    api_key: Optional[str] = Field("", description="Optional client API key override")
    target_format: str = Field("Auto-Detect", description="Target format e.g. Auto-Detect, Shorts, Long-form")
    target_tone: str = Field("Auto-Detect", description="Target tone e.g. Auto-Detect, Punchy, Storytelling")

class NicheDiscoveryRequest(BaseModel):
    category: Optional[str] = "Finance & Wealth"
    ai_provider: Optional[str] = "deepseek"
    api_key: Optional[str] = ""

class NicheLaunchRequest(BaseModel):
    niche_id: str = Field(..., description="Selected niche ID")
    ai_provider: Optional[str] = Field("deepseek", description="AI Provider")
    api_key: Optional[str] = ""

@app.get("/", response_class=HTMLResponse)
async def home(request: Request):
    default_key_set = bool(_clean_env("DEEPSEEK_API_KEY") or _clean_env("GEMINI_API_KEY"))
    return templates.TemplateResponse(
        request=request,
        name="index.html",
        context={"default_key_set": default_key_set}
    )

@app.get("/health")
async def health():
    return {
        "status": "ok",
        "service": "TubeClone AI",
        "has_backend_key": bool(_clean_env("DEEPSEEK_API_KEY") or _clean_env("GEMINI_API_KEY")),
    }

@app.get("/api/trending-niches")
async def get_trending_niches_get(
    category: str = Query("Finance & Wealth"),
    ai_provider: str = Query("deepseek"),
    api_key: str = Query("")
):
    provider, resolved_key = _resolve_provider_and_key(ai_provider, api_key)

    res = NicheService.discover_dynamic_niches(
        category=category,
        api_key=resolved_key,
        ai_provider=provider
    )
    return JSONResponse(content=res)

@app.post("/api/trending-niches")
async def get_trending_niches_post(payload: NicheDiscoveryRequest):
    cat = payload.category or "Finance & Wealth"
    provider, resolved_key = _resolve_provider_and_key(payload.ai_provider, payload.api_key)

    res = NicheService.discover_dynamic_niches(
        category=cat,
        api_key=resolved_key,
        ai_provider=provider
    )
    return JSONResponse(content=res)

@app.get("/api/launch-niche-channel")
async def launch_niche_channel_get(
    niche_id: str = Query("stealth-wealth"),
    ai_provider: str = Query("deepseek"),
    api_key: str = Query("")
):
    provider, key = _resolve_provider_and_key(ai_provider, api_key)

    if not key:
        return JSONResponse(
            status_code=400,
            content={
                "success": False,
                "error": "No AI API Key found in backend environment variables (DEEPSEEK_API_KEY or GEMINI_API_KEY). Please add it to your Vercel / server Environment Variables."
            }
        )

    niches_res = NicheService.discover_dynamic_niches(category="Finance & Wealth", api_key=key, ai_provider=provider)
    niches = niches_res.get("niches", [])
    target_niche = next((n for n in niches if n.get("id") == niche_id), None)

    if not target_niche:
        target_niche = {
            "niche_name": niche_id.replace("-", " ").title(),
            "category": "Trending Niche",
            "cpm_estimate": "$25 - $40",
            "description": "High-demand, unexploited YouTube creator niche."
        }

    ai_result = AIService.generate_niche_channel_launcher(
        niche_info=target_niche,
        api_key=key,
        ai_provider=provider
    )

    if not ai_result.get("success"):
        return JSONResponse(
            status_code=400,
            content={"success": False, "error": ai_result.get("error", "Failed to launch niche channel")}
        )

    return JSONResponse(content={
        "success": True,
        "niche": target_niche,
        "video_metadata": {
            "title": f"New Channel Setup: {target_niche.get('niche_name', 'Trending Niche')}",
            "author": "New Creator",
            "thumbnail": "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=500&auto=format&fit=crop"
        },
        "data": ai_result["data"]
    })

@app.post("/api/launch-niche-channel")
async def launch_niche_channel_post(payload: NicheLaunchRequest):
    target_id = payload.niche_id or "stealth-wealth"
    provider, key = _resolve_provider_and_key(payload.ai_provider, payload.api_key)

    if not key:
        return JSONResponse(
            status_code=400,
            content={
                "success": False,
                "error": "No AI API Key found in backend environment variables (DEEPSEEK_API_KEY or GEMINI_API_KEY). Please add it to your Vercel / server Environment Variables."
            }
        )

    niches_res = NicheService.discover_dynamic_niches(category="Finance & Wealth", api_key=key, ai_provider=provider)
    niches = niches_res.get("niches", [])
    target_niche = next((n for n in niches if n.get("id") == target_id), None)

    if not target_niche:
        target_niche = {
            "niche_name": target_id.replace("-", " ").title(),
            "category": "Trending Niche",
            "cpm_estimate": "$25 - $40",
            "description": "High-demand, unexploited YouTube creator niche."
        }

    ai_result = AIService.generate_niche_channel_launcher(
        niche_info=target_niche,
        api_key=key,
        ai_provider=provider
    )

    if not ai_result.get("success"):
        return JSONResponse(
            status_code=400,
            content={"success": False, "error": ai_result.get("error", "Failed to launch niche channel")}
        )

    return JSONResponse(content={
        "success": True,
        "niche": target_niche,
        "video_metadata": {
            "title": f"New Channel Setup: {target_niche.get('niche_name', 'Trending Niche')}",
            "author": "New Creator",
            "thumbnail": "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=500&auto=format&fit=crop"
        },
        "data": ai_result["data"]
    })

@app.post("/api/analyze")
async def analyze_video(payload: AnalyzeRequest):
    url_or_topic = payload.youtube_url.strip()
    if not url_or_topic:
        raise HTTPException(status_code=400, detail="Video URL or Channel URL is required")

    # 1. Extract Video / Channel Info
    video_info = VideoService.get_video_info(url_or_topic)
    metadata = video_info.get("metadata", {})
    transcript_text = video_info.get("transcript", "")
    transcript_status = video_info.get("transcript_status", {})

    # 2. Determine Backend API Key (auto-falls back between DEEPSEEK_API_KEY & GEMINI_API_KEY)
    provider, api_key = _resolve_provider_and_key(payload.ai_provider, payload.api_key)

    if not api_key:
        return JSONResponse(
            status_code=400,
            content={
                "success": False,
                "error": "No AI API Key found in backend environment variables (DEEPSEEK_API_KEY or GEMINI_API_KEY). Please add it to your Vercel / server Environment Variables."
            }
        )

    # 3. Generate Complete 12-State Channel Clone Package
    ai_result = AIService.generate_cloned_content(
        transcript=transcript_text,
        video_metadata=metadata,
        api_key=api_key,
        ai_provider=provider,
        target_format=payload.target_format,
        target_tone=payload.target_tone
    )

    if not ai_result.get("success"):
        return JSONResponse(
            status_code=400,
            content={
                "success": False,
                "error": ai_result.get("error", "Failed to generate AI content"),
                "metadata": metadata
            }
        )

    return JSONResponse(content={
        "success": True,
        "platform": video_info.get("platform", "Video"),
        "video_metadata": metadata,
        "transcript_status": transcript_status,
        "data": ai_result["data"]
    })

@app.post("/api/export-docx")
async def export_docx(data: Dict[str, Any] = Body(...)):
    """
    State 12: Exports all 12 states into a beautifully formatted Microsoft Word (.docx) Document!
    """
    try:
        docx_stream = DocxService.generate_docx(data)
        return StreamingResponse(
            docx_stream,
            media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            headers={"Content-Disposition": "attachment; filename=Channel_Clone_Package.docx"}
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to export Word Document: {str(e)}")

if __name__ == "__main__":
    port = int(os.getenv("PORT", 8000))
    host = os.getenv("HOST", "127.0.0.1")
    uvicorn.run("app.main:app", host=host, port=port, reload=True)
