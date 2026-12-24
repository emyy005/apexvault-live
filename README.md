# ApexVault Capital

The site uses a Python FastAPI backend with SQLite; it does not require Supabase.
Vercel routes requests through `app.py`, which serves the supplied `index.html`,
static assets, account authentication, and the existing dashboard/admin routes.

## Run locally

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
export APEX_SECRET_KEY="$(python -c 'import secrets; print(secrets.token_urlsafe(48))')"
export APEX_ADMIN_EMAIL="admin@example.com"
export APEX_ADMIN_PASSWORD="set-a-unique-strong-password"
uvicorn app:app --host 127.0.0.1 --port 8000
```

Open `http://127.0.0.1:8000`. The demo login is available from the sign-in page
and starts with a zero balance. Set the admin environment variables before
starting the app to create an administrator account.

## Storage and production limits

SQLite is stored at `APEX_DB_PATH` when set. Locally it defaults to
`data/apexvault.db`. Vercel functions use `/tmp/apexvault.db`, which is temporary
and may be cleared or isolated between instances. That is suitable only for a
non-production preview; account and session data are not durable there. For
persistent accounts, run the Python app on a host with a persistent disk and set
`APEX_DB_PATH` to a file on that disk.

The market prices and trading terminal are simulations. No exchange execution,
real wallet custody, on-chain payment verification, or investment returns are
connected. Placeholder deposit addresses are not published; configure valid
custody rails only after they are independently verified and secured.
