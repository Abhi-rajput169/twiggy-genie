
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from app.api.agent import router as agent_router
from app.api.eval import router as eval_router
from app.database.connection import engine
from app.api.restaurants import router as restaurant_router
from app.api.cart import router as cart_router
from app.api.orders import router as orders_router

app = FastAPI(title="Twiggy Genie API")

# Allow the React frontend to communicate with FastAPI
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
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
