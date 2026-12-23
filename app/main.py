
from fastapi import FastAPI
from sqlalchemy import text
from app.api.eval import router as eval_router
from app.database.connection import engine
from app.api.restaurants import router as restaurant_router

app = FastAPI(title="Twiggy Genie API")
app.include_router(eval_router)
app.include_router(restaurant_router)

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
