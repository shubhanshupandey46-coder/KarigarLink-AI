"""Persistent artisan product catalog API for KarigarLink AI."""

import json
import sqlite3

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field, field_validator

from database import get_connection, initialize_database


router = APIRouter(
    prefix="/api/products",
    tags=["Artisan Catalog"],
)


class ProductCreate(BaseModel):
    artisan_name: str = Field(min_length=1, max_length=150)
    product_name: str = Field(min_length=1, max_length=250)
    category: str = Field(min_length=1, max_length=120)
    craft_type: str = Field(min_length=1, max_length=150)
    materials: list[str] = Field(default_factory=list)
    description: str = ""
    wholesale_price: float = Field(ge=0)
    location: str = Field(min_length=1, max_length=150)
    monthly_capacity: int = Field(ge=0)

    @field_validator(
        "artisan_name",
        "product_name",
        "category",
        "craft_type",
        "location",
    )
    @classmethod
    def nonblank(cls, value):
        if not value.strip():
            raise ValueError("Must not be blank")
        return value.strip()

    @field_validator("materials")
    @classmethod
    def clean_materials(cls, values):
        return [
            item.strip()
            for item in values
            if item.strip()
        ]


def as_product(row):
    product = dict(row)
    product["materials"] = json.loads(
        product.pop("materials_json")
    )
    return product


@router.post("", status_code=201)
def save_product(product: ProductCreate):
    initialize_database()

    try:
        with get_connection() as connection:
            cursor = connection.execute(
                """
                INSERT INTO artisan_products (
                    artisan_name,
                    product_name,
                    category,
                    craft_type,
                    materials_json,
                    description,
                    wholesale_price,
                    location,
                    monthly_capacity
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    product.artisan_name,
                    product.product_name,
                    product.category,
                    product.craft_type,
                    json.dumps(
                        product.materials,
                        ensure_ascii=False,
                    ),
                    product.description,
                    product.wholesale_price,
                    product.location,
                    product.monthly_capacity,
                ),
            )

            row = connection.execute(
                "SELECT * FROM artisan_products WHERE id = ?",
                (cursor.lastrowid,),
            ).fetchone()

        return as_product(row)

    except sqlite3.Error as exc:
        raise HTTPException(
            status_code=500,
            detail="Could not save product",
        ) from exc


@router.get("")
def list_products():
    initialize_database()

    with get_connection() as connection:
        rows = connection.execute(
            """
            SELECT *
            FROM artisan_products
            ORDER BY id DESC
            """
        ).fetchall()

    return [as_product(row) for row in rows]


@router.get("/{product_id}")
def get_product(product_id: int):
    initialize_database()

    with get_connection() as connection:
        row = connection.execute(
            "SELECT * FROM artisan_products WHERE id = ?",
            (product_id,),
        ).fetchone()

    if row is None:
        raise HTTPException(
            status_code=404,
            detail="Product not found",
        )

    return as_product(row)