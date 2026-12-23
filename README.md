# ApexVault Capital — Complete Full-Stack Python Package (v2)

Includes frontend (Jinja2 + CSS + JS) and backend (FastAPI + SQLite) compiled together with an **automatic updater script** (`update_and_run.py`).

## Quick Start
```bash
unzip apexvault_complete_fullstack_v2.zip
cd apexvault_v2
pip install -r requirements.txt
python update_and_run.py
```

## Automatically Update an Existing Old Site Folder
```bash
python update_and_run.py --target /path/to/your/old/apexvault
```
This backs up `data/apexvault.db`, replaces old code files with v2, runs non-destructive SQLite migrations, and starts the server on `http://127.0.0.1:8000`.

## Pre-seeded Accounts
- **Admin:** `admin@apexvault.local` / `Admin1234!` *(Admin link is completely hidden until signed in as admin)*
- **Demo Investor:** `demo@apexvault.local` / `Demo1234!`

## Production configuration

Set `APEX_SECRET_KEY`, `APEX_ADMIN_EMAIL`, and `APEX_ADMIN_PASSWORD` as environment variables in production.
