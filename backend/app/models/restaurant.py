
from sqlalchemy import (
    String,
    Text,
    Float,
    Boolean,
    Integer,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.connection import Base


class Restaurant(Base):
    __tablename__ = "restaurants"

    # Preserve original dataset ID: R001, R002, etc.
    id: Mapped[str] = mapped_column(
        String(10),
        primary_key=True
    )

    name: Mapped[str] = mapped_column(
        String(200),
        nullable=False,
        index=True
    )

    city: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
        index=True
    )

    cuisine: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
        index=True
    )

    description: Mapped[str | None] = mapped_column(
        Text,
        nullable=True
    )

    lat: Mapped[float] = mapped_column(
        Float,
        nullable=False
    )

    lng: Mapped[float] = mapped_column(
        Float,
        nullable=False
    )

    rating: Mapped[float] = mapped_column(
        Float,
        nullable=False
    )

    open_hours: Mapped[str] = mapped_column(
        String(30),
        nullable=False
    )

    is_open: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False
    )

    price_band: Mapped[int] = mapped_column(
        Integer,
        nullable=False
    )

    dishes: Mapped[list["Dish"]] = relationship(
        back_populates="restaurant"
    )
