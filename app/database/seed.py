
import json
from pathlib import Path

from sqlalchemy.dialects.postgresql import insert

from app.database.connection import SessionLocal
from app.models import Restaurant, Dish


# Project root: twiggy-genie/
PROJECT_ROOT = Path(__file__).resolve().parents[3]
DATA_DIR = PROJECT_ROOT / "data"


def load_json(filename: str):
    """Read and validate a JSON dataset."""
    file_path = DATA_DIR / filename

    if not file_path.exists():
        raise FileNotFoundError(f"Dataset not found: {file_path}")

    with file_path.open("r", encoding="utf-8") as file:
        records = json.load(file)

    if not isinstance(records, list):
        raise ValueError(f"{filename} must contain a JSON list.")

    return records


def upsert_records(session, model, records, batch_size=500):
    """Insert records and update existing records with matching IDs."""
    if not records:
        return

    for start in range(0, len(records), batch_size):
        batch = records[start:start + batch_size]

        statement = insert(model).values(batch)

        update_values = {
            key: getattr(statement.excluded, key)
            for key in batch[0]
            if key != "id"
        }

        statement = statement.on_conflict_do_update(
            index_elements=["id"],
            set_=update_values
        )

        session.execute(statement)


def seed_database():
    print("Loading dataset files...")

    restaurants = load_json("restaurants.json")
    dishes = load_json("dishes.json")

    print(f"Restaurants found: {len(restaurants)}")
    print(f"Dishes found: {len(dishes)}")

    # Validate dish references before inserting anything.
    restaurant_ids = {item["id"] for item in restaurants}
    invalid_dishes = [
        dish["id"]
        for dish in dishes
        if dish["restaurant_id"] not in restaurant_ids
    ]

    if invalid_dishes:
        raise ValueError(
            f"Dishes reference unknown restaurants: {invalid_dishes[:10]}"
        )

    # One transaction: both datasets succeed or neither is committed.
    with SessionLocal.begin() as session:
        upsert_records(session, Restaurant, restaurants)
        print("Restaurants inserted/updated.")

        upsert_records(session, Dish, dishes)
        print("Dishes inserted/updated.")

    print("\nDatabase seeding completed successfully!")
    print(f"Restaurants processed: {len(restaurants)}")
    print(f"Dishes processed: {len(dishes)}")


if __name__ == "__main__":
    seed_database()
