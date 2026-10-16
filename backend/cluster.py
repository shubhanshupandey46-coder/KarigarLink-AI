from fastapi import APIRouter
from pydantic import BaseModel, Field

router = APIRouter(prefix="/api", tags=["Cluster Fulfilment"])


class ClusterArtisan(BaseModel):
    artisan_id: str
    artisan_name: str
    product_name: str
    category: str
    materials: list[str]
    wholesale_price: float = Field(ge=0)
    location: str
    available_capacity: int = Field(ge=0)


class ClusterRFQ(BaseModel):
    product_required: str
    category: str
    preferred_materials: list[str]
    maximum_unit_price: float = Field(ge=0)
    delivery_location: str
    quantity: int = Field(gt=0)


class ClusterRequest(BaseModel):
    buyer: ClusterRFQ
    artisans: list[ClusterArtisan]


def normalize(value: str) -> str:
    return " ".join(value.lower().strip().split())


@router.post("/cluster-fulfilment")
def calculate_cluster(request: ClusterRequest):
    buyer = request.buyer

    required_materials = {
        normalize(material)
        for material in buyer.preferred_materials
    }

    eligible = []
    excluded = []

    for artisan in request.artisans:
        artisan_materials = {
            normalize(material)
            for material in artisan.materials
        }

        reasons = []

        if normalize(artisan.category) != normalize(buyer.category):
            reasons.append("Category mismatch")

        if not required_materials.issubset(artisan_materials):
            reasons.append("Required materials unavailable")

        if artisan.wholesale_price > buyer.maximum_unit_price:
            reasons.append("Exceeds buyer budget")

        if artisan.available_capacity == 0:
            reasons.append("No available capacity")

        if reasons:
            excluded.append({
                "artisan_id": artisan.artisan_id,
                "artisan_name": artisan.artisan_name,
                "reasons": reasons,
            })
        else:
            eligible.append(artisan)

    # Prefer local suppliers, then lower wholesale prices.
    # Stable sorting keeps the result deterministic.
    eligible.sort(
        key=lambda artisan: (
            normalize(artisan.location)
            != normalize(buyer.delivery_location),
            artisan.wholesale_price,
            artisan.artisan_id,
        )
    )

    remaining = buyer.quantity
    allocations = []
    estimated_total = 0.0

    for artisan in eligible:
        if remaining == 0:
            break

        allocated = min(
            artisan.available_capacity,
            remaining,
        )

        subtotal = round(
            allocated * artisan.wholesale_price,
            2,
        )

        allocations.append({
            "artisan_id": artisan.artisan_id,
            "artisan_name": artisan.artisan_name,
            "product_name": artisan.product_name,
            "location": artisan.location,
            "allocated_units": allocated,
            "available_capacity": artisan.available_capacity,
            "unit_price": artisan.wholesale_price,
            "subtotal": subtotal,
        })

        estimated_total += subtotal
        remaining -= allocated

    fulfilled = buyer.quantity - remaining

    return {
        "requested_quantity": buyer.quantity,
        "allocated_quantity": fulfilled,
        "unfulfilled_quantity": remaining,
        "fully_allocated": remaining == 0,
        "fulfilment_percent": round(
            100 * fulfilled / buyer.quantity,
            2,
        ),
        "artisans_selected": len(allocations),
        "allocations": allocations,
        "excluded_artisans": excluded,
        "estimated_product_cost": round(
            estimated_total,
            2,
        ),
        "currency": "INR",
        "note": (
            "Prototype allocation using supplied artisan data. "
            "Product specifications, available inventory, "
            "production timelines, shipping and supplier "
            "commitments must be verified before an order "
            "can be confirmed."
        ),
    }