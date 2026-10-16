"""SQLite storage for KarigarLink AI's artisan catalog (Phase 5)."""

import os
import sqlite3
from contextlib import contextmanager
from pathlib import Path

DATABASE_PATH = Path(
    os.getenv("KARIGARLINK_DB_PATH", str(Path(__file__).resolve().parent / "karigarlink.db"))
)


@contextmanager
def get_connection():
    """Provide a connection with dictionary-like rows and safe transaction handling."""
    DATABASE_PATH.parent.mkdir(parents=True, exist_ok=True)
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    try:
        yield connection
        connection.commit()
    except Exception:
        connection.rollback()
        raise
    finally:
        connection.close()


def initialize_database():
    """Create the artisan products table if it doesn't already exist."""
    with get_connection() as connection:
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS artisan_products (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                artisan_name TEXT NOT NULL,
                product_name TEXT NOT NULL,
                category TEXT NOT NULL,
                craft_type TEXT NOT NULL,
                materials_json TEXT NOT NULL,
                description TEXT NOT NULL DEFAULT '',
                wholesale_price REAL NOT NULL CHECK (wholesale_price >= 0),
                location TEXT NOT NULL,
                monthly_capacity INTEGER NOT NULL CHECK (monthly_capacity >= 0),
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            )
            """
        )


if __name__ == "__main__":
    initialize_database()
    print(f"Database initialized: {DATABASE_PATH}")
