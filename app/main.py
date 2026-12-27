from contextlib import asynccontextmanager

from fastapi import FastAPI
from starlette.middleware.sessions import SessionMiddleware

from app.core.config import settings
from app.api.routes import auth, products
from app.database.database import create_tables
from app.scheduler.scheduler import start_scheduler, stop_scheduler


@asynccontextmanager
async def lifespan(app: FastAPI):
    create_tables()
    start_scheduler()
    try:
        yield
    finally:
        stop_scheduler()


app = FastAPI(title="Price Tracker API", version="1.0.0", lifespan=lifespan)
if not settings.session_secret:
    raise RuntimeError("SESSION_SECRET must be configured")
app.add_middleware(SessionMiddleware, secret_key=settings.session_secret,
                   same_site="lax", https_only=settings.session_https_only)
app.include_router(auth.router)
app.include_router(products.router)


@app.get("/")
def home():
    return {"message": "Price Tracker API is running"}


