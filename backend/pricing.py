
from decimal import Decimal, InvalidOperation, ROUND_HALF_UP

from fastapi import APIRouter
from pydantic import BaseModel, Field, field_validator

router = APIRouter(prefix="/api", tags=["Fair Pricing"])

MONEY = Decimal("0.01")


class PricingInput(BaseModel):
    material_cost: Decimal = Field(ge=0)
    labor_hours: Decimal = Field(ge=0)
    hourly_rate: Decimal = Field(ge=0)
    packaging_cost: Decimal = Field(default=0, ge=0)
    overhead_cost: Decimal = Field(default=0, ge=0)
    profit_margin: Decimal = Field(default=25, ge=0, lt=100)
    wholesale_discount: Decimal = Field(default=10, ge=0, le=100)

    @field_validator("*", mode="before")
    @classmethod
    def validate_number(cls, value):
        try:
            number = Decimal(str(value))
            if not number.is_finite():
                raise ValueError("Enter a finite number.")
            return number
        except (InvalidOperation, TypeError):
            raise ValueError("Enter a valid number.")


def money(value: Decimal) -> float:
    return float(value.quantize(MONEY, rounding=ROUND_HALF_UP))


@router.post("/fair-price")
def calculate_fair_price(data: PricingInput):
    labor_cost = data.labor_hours * data.hourly_rate

    production_cost = (
        data.material_cost
        + labor_cost
        + data.packaging_cost
        + data.overhead_cost
    )

    selling_price = production_cost / (
        Decimal("1") - data.profit_margin / Decimal("100")
    )

    wholesale_price = selling_price * (
        Decimal("1") - data.wholesale_discount / Decimal("100")
    )

    wholesale_profit = wholesale_price - production_cost

    return {
        "currency": "INR",
        "breakdown": {
            "materials": money(data.material_cost),
            "labor": money(labor_cost),
            "packaging": money(data.packaging_cost),
            "overhead": money(data.overhead_cost),
        },
        "production_cost": money(production_cost),
        "suggested_selling_price": money(selling_price),
        "suggested_wholesale_price": money(wholesale_price),
        "wholesale_profit": money(wholesale_profit),
        "wholesale_profitable": wholesale_profit >= 0,
        "profit_margin_percent": money(data.profit_margin),
        "wholesale_discount_percent": money(data.wholesale_discount),
        "note": (
            "Cost-based estimate, not a verified market price. "
            "Shipping, taxes and marketplace fees are excluded "
            "unless included in the entered costs."
        ),
    }