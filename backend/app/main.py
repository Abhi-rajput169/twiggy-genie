
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from app.api.agent import router as agent_router
from app.api.eval import router as eval_router
from app.database.connection import engine, settings
from app.api.restaurants import router as restaurant_router
from app.api.cart import router as cart_router
from app.api.orders import router as orders_router

app = FastAPI(title="Twiggy Genie API")

allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]
if settings.FRONTEND_URL:
    frontend_origin = settings.FRONTEND_URL.strip().rstrip("/")
    if frontend_origin and frontend_origin not in allowed_origins:
        allowed_origins.append(frontend_origin)
if settings.CORS_ORIGINS:
    for origin in settings.CORS_ORIGINS.split(","):
        cleaned = origin.strip().rstrip("/")
        if cleaned and cleaned not in allowed_origins:
            allowed_origins.append(cleaned)

# Allow the React frontend to communicate with FastAPI
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(eval_router)
app.include_router(restaurant_router)
app.include_router(cart_router)
app.include_router(orders_router)
app.include_router(agent_router)

@app.get("/")
def home():
    return {"message": "Twiggy Genie API is running!"}


@app.get("/health/db")
def database_health():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {"database": "connected"}

    except Exception as error:
        return {
            "database": "disconnected",
            "error": str(error)
        }
