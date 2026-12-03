import logging
import os
from pathlib import Path

# main.py
import dotenv
from fastapi import FastAPI
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded

from .routes.api_agent import route
from .routes.authentification import auth
from .routes.streaming_api import stream_router
from .services.limiter import limiter

dotenv.load_dotenv()

logging.basicConfig(
    level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s"
)

app = FastAPI()

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)  # type: ignore
app.include_router(route)
app.include_router(stream_router)
app.include_router(auth)

STATIC_DIR = Path("src/heavensdoor/app/static")
# Output of the React build (`npm run build` in /frontend).
DIST_DIR = STATIC_DIR / "dist"
# The mount target must exist even before the frontend is built.
DIST_DIR.mkdir(parents=True, exist_ok=True)
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")


def _spa_response() -> HTMLResponse:
    """Serve the built React app, injecting the backend URL."""
    index = DIST_DIR / "index.html"
    if not index.is_file():
        return HTMLResponse(
            "Frontend not built. Run `npm ci && npm run build` in /frontend.",
            status_code=503,
        )
    html = index.read_text(encoding="utf-8")
    backend_url = os.getenv("backendurl") or ""
    return HTMLResponse(html.replace("__BACKEND_URL__", backend_url))


# Client-side routes handled by React Router in the SPA.
@app.get("/", response_class=HTMLResponse)
@app.get("/about", response_class=HTMLResponse)
@app.get("/auth/login", response_class=HTMLResponse)
@app.get("/auth/signup", response_class=HTMLResponse)
@app.get("/auth/confirm", response_class=HTMLResponse)
@app.get("/apply-candidate", response_class=HTMLResponse)
def spa_page():
    return _spa_response()
