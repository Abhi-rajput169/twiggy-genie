from sqlalchemy import String, Integer, Float, Boolean, ForeignKey
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.connection import Base


class Dish(Base):
    __tablename__ = "dishes"

    # Preserve original dataset ID: D0001, D0002, etc.
    id: Mapped[str] = mapped_column(
        String(10),
        primary_key=True
    )

    restaurant_id: Mapped[str] = mapped_column(
        ForeignKey("restaurants.id"),
        nullable=False,
        index=True
    )

    name: Mapped[str] = mapped_column(
        String(200),
        nullable=False,
        index=True
    )

    veg_type: Mapped[str] = mapped_column(
        String(20),
        nullable=False
    )

    jain_friendly: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False
    )

    spice_level: Mapped[int] = mapped_column(
        Integer,
        nullable=False
    )

    allergens: Mapped[list[str]] = mapped_column(
    JSONB,
    default=list,
    nullable=False
   )

    price: Mapped[int] = mapped_column(
        Integer,
        nullable=False
    )

    prep_minutes: Mapped[int] = mapped_column(
        Integer,
        nullable=False
    )

    rating: Mapped[float] = mapped_column(
        Float,
        nullable=False
    )

    restaurant: Mapped["Restaurant"] = relationship(
        back_populates="dishes"
    )
