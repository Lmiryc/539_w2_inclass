from datetime import datetime, timezone
from pathlib import Path
import sqlite3

from flask import Flask, jsonify, request
from flask_cors import CORS

BASE_DIR = Path(__file__).resolve().parent
DATABASE = BASE_DIR / "comments.db"

app = Flask(__name__)
CORS(app)


def get_connection():
    connection = sqlite3.connect(DATABASE)
    connection.row_factory = sqlite3.Row
    return connection


def initialize_database():
    with get_connection() as connection:
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS comments (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                destination TEXT NOT NULL,
                text TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
            """
        )


@app.get("/api/comments")
def list_comments():
    with get_connection() as connection:
        rows = connection.execute(
            "SELECT id, name, destination, text, created_at FROM comments "
            "ORDER BY created_at DESC"
        ).fetchall()
    return jsonify([dict(row) for row in rows])


@app.post("/api/comments")
def create_comment():
    payload = request.get_json(silent=True) or {}
    name = str(payload.get("name", "")).strip()
    destination = str(payload.get("destination", "")).strip()
    text = str(payload.get("text", "")).strip()

    if not name or not destination or not text:
        return jsonify({"error": "Name, destination, and note are required."}), 400
    if len(name) > 80 or len(destination) > 80 or len(text) > 500:
        return jsonify({"error": "Please keep your name under 80 characters and note under 500 characters."}), 400

    created_at = datetime.now(timezone.utc).isoformat()
    with get_connection() as connection:
        cursor = connection.execute(
            "INSERT INTO comments (name, destination, text, created_at) VALUES (?, ?, ?, ?)",
            (name, destination, text, created_at),
        )
        comment = connection.execute(
            "SELECT id, name, destination, text, created_at FROM comments WHERE id = ?",
            (cursor.lastrowid,),
        ).fetchone()
    return jsonify(dict(comment)), 201


initialize_database()

if __name__ == "__main__":
    app.run(debug=True, port=5000)
