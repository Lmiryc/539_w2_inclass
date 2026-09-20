# Wander Notes

A React travel journal based on the original Lake Tahoe, Ann Arbor, and Shanghai
exercise. The guest book uses a Flask API and SQLite so notes persist between
page loads.

## Run locally

Install the frontend dependencies and start Vite:

```bash
npm install
npm run dev
```

In a second terminal, install the Python dependencies and start Flask:

```bash
python3 -m venv .venv
. .venv/bin/activate
pip install -r backend/requirements.txt
python backend/app.py
```

Open `http://localhost:5173`. Vite proxies `/api` requests to Flask on port
5000. The SQLite database is created at `backend/comments.db` on first run.
