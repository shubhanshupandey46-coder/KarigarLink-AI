
from fastapi import APIRouter
from pydantic import BaseModel, Field

router = APIRouter(prefix="/api", tags=["Buyer Matching"])


class ArtisanProduct(BaseModel):
    product_name: str
    category: str
    craft_type: str
    materials: list[str]
    wholesale_price: float = Field(ge=0)
    location: str
    monthly_capacity: int = Field(ge=0)


class BuyerRFQ(BaseModel):
    product_required: str
    category: str
    preferred_materials: list[str]
    maximum_unit_price: float = Field(ge=0)
    delivery_location: str
    quantity: int = Field(gt=0)


class MatchingRequest(BaseModel):
    artisan: ArtisanProduct
    buyer: BuyerRFQ


def normalize(value: str) -> str:
    return " ".join(value.lower().strip().split())


def word_similarity(first: str, second: str) -> float:
    first_words = set(normalize(first).split())
    second_words = set(normalize(second).split())

    if not first_words or not second_words:
        return 0.0

    return len(first_words & second_words) / len(
        first_words | second_words
    )


@router.post("/match-buyer")
def match_buyer(request: MatchingRequest):
    artisan = request.artisan
    buyer = request.buyer

    # 1. Craft/category: 30 points
    category_score = word_similarity(
        artisan.category,
        buyer.category,
    )

    craft_score = word_similarity(
        f"{artisan.product_name} {artisan.craft_type}",
        buyer.product_required,
    )

    craft_points = 30 * (
        0.6 * category_score + 0.4 * craft_score
    )

    # 2. Materials: 25 points
    artisan_materials = {
        normalize(material)
        for material in artisan.materials
    }

    requested_materials = {
        normalize(material)
        for material in buyer.preferred_materials
    }

    if requested_materials:
        matched_materials = (
            artisan_materials & requested_materials
        )

        material_points = 25 * (
            len(matched_materials)
            / len(requested_materials)
        )
    else:
        material_points = 25

    # 3. Price: 20 points
    price_points = (
        20
        if artisan.wholesale_price
        <= buyer.maximum_unit_price
        else 0
    )

    # 4. Location: 15 points
    location_points = (
        15
        if normalize(artisan.location)
        == normalize(buyer.delivery_location)
        else 0
    )

    # 5. Capacity: 10 points
    capacity_points = 10 * min(
        artisan.monthly_capacity / buyer.quantity,
        1,
    )

    total_score = round(
        craft_points
        + material_points
        + price_points
        + location_points
        + capacity_points,
        2,
    )

    return {
        "artisan_product": artisan.product_name,
        "buyer_requirement": buyer.product_required,
        "match_score": total_score,
        "score_out_of": 100,
        "breakdown": {
            "craft_category": round(craft_points, 2),
            "materials": round(material_points, 2),
            "price": round(price_points, 2),
            "location": round(location_points, 2),
            "capacity": round(capacity_points, 2),
        },
        "checks": {
            "within_budget": (
                artisan.wholesale_price
                <= buyer.maximum_unit_price
            ),
            "same_location": (
                normalize(artisan.location)
                == normalize(buyer.delivery_location)
            ),
            "can_fulfil_alone": (
                artisan.monthly_capacity
                >= buyer.quantity
            ),
            "capacity_shortfall": max(
                buyer.quantity
                - artisan.monthly_capacity,
                0,
            ),
        },
        "note": (
            "Prototype rule-based matching score. "
            "A high score does not guarantee order fulfilment. "
            "Delivery logistics and production lead time "
            "require separate verification."
        ),
    }