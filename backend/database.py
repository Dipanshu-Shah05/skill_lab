"""Straightforward SQLite helpers for saving and searching tickets."""

import sqlite3
from pathlib import Path
from typing import Any


DB_PATH = Path(__file__).resolve().parent / "tickets.db"


def connect() -> sqlite3.Connection:
    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def initialize_database() -> None:
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    with connect() as connection:
        connection.execute(
            """CREATE TABLE IF NOT EXISTS tickets (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                ticket_text TEXT NOT NULL,
                category TEXT NOT NULL,
                priority TEXT NOT NULL,
                sentiment TEXT NOT NULL,
                team TEXT NOT NULL,
                reply TEXT NOT NULL,
                created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
            )"""
        )


def save_ticket(ticket_text: str, classification: dict[str, Any]) -> dict[str, Any]:
    with connect() as connection:
        cursor = connection.execute(
            """INSERT INTO tickets
            (ticket_text, category, priority, sentiment, team, reply)
            VALUES (?, ?, ?, ?, ?, ?)""",
            (
                ticket_text,
                classification["category"],
                classification["priority"],
                classification["sentiment"],
                classification["team"],
                classification["reply"],
            ),
        )
        row = connection.execute(
            "SELECT * FROM tickets WHERE id = ?", (cursor.lastrowid,)
        ).fetchone()
    return dict(row)


def list_tickets(filters: dict[str, str | None], limit: int = 200) -> list[dict[str, Any]]:
    clauses: list[str] = []
    values: list[Any] = []
    for field in ("category", "priority", "sentiment", "team"):
        value = filters.get(field)
        if value:
            clauses.append(f"{field} = ?")
            values.append(value)
    query = "SELECT * FROM tickets"
    if clauses:
        query += " WHERE " + " AND ".join(clauses)
    search = filters.get("q")
    if search:
        query += (" AND " if clauses else " WHERE ") + "(ticket_text LIKE ? OR reply LIKE ?)"
        values.extend((f"%{search}%", f"%{search}%"))
    query += " ORDER BY id DESC LIMIT ?"
    values.append(limit)
    with connect() as connection:
        return [dict(row) for row in connection.execute(query, values).fetchall()]


def get_dashboard_counts() -> dict[str, Any]:
    fields = {
        "by_category": ("category", ["Billing", "Bug report", "Account", "Other"]),
        "by_priority": ("priority", ["P1", "P2", "P3", "P4"]),
        "by_sentiment": ("sentiment", ["Angry", "Frustrated", "Neutral", "Satisfied"]),
        "by_team": (
            "team",
            ["Payments Team", "Technical Support Team", "Account Support Team", "General Support Team"],
        ),
    }
    result: dict[str, Any] = {}
    with connect() as connection:
        result["total"] = connection.execute("SELECT COUNT(*) FROM tickets").fetchone()[0]
        for output_key, (column, labels) in fields.items():
            rows = connection.execute(
                f"SELECT {column}, COUNT(*) AS count FROM tickets GROUP BY {column}"
            ).fetchall()
            counts = {row[column]: row["count"] for row in rows}
            result[output_key] = {label: counts.get(label, 0) for label in labels}
    return result
