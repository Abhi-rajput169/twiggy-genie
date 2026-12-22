
from fastapi import FastAPI
from sqlalchemy import text

from app.database.connection import engine

app = FastAPI(title="Twiggy Genie API")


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
