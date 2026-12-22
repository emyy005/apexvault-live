"""
ApexVault Automatic Site Updater & Launcher
-------------------------------------------
1. Backs up any existing old site database (data/apexvault.db) to data/backups/.
2. Copies/syncs the new application code over the target directory if specified.
3. Initializes/migrates SQLite tables non-destructively (adds new columns/wallets/tables).
4. Starts the FastAPI server with Uvicorn.

Usage:
    python update_and_run.py
    python update_and_run.py --target /path/to/old/apexvault
"""
import argparse
import os
import shutil
import subprocess
import sys
from datetime import datetime

EXCLUDE = {"data", "__pycache__", ".git", "backups"}

def backup_db(target_dir: str):
    db_file = os.path.join(target_dir, "data", "apexvault.db")
    if os.path.exists(db_file):
        bdir = os.path.join(target_dir, "data", "backups")
        os.makedirs(bdir, exist_ok=True)
        ts = datetime.now().strftime("%Y%m%d_%H%M%S")
        dest = os.path.join(bdir, f"apexvault_{ts}.db")
        shutil.copy2(db_file, dest)
        print(f"[BACKUP] Saved existing DB to {dest}")

def sync_to_target(src_dir: str, target_dir: str):
    src_abs = os.path.abspath(src_dir)
    tgt_abs = os.path.abspath(target_dir)
    if src_abs == tgt_abs:
        print("[UPDATE] Running in-place.")
        return
    os.makedirs(tgt_abs, exist_ok=True)
    backup_db(tgt_abs)
    for root, dirs, files in os.walk(src_abs):
        dirs[:] = [d for d in dirs if d not in EXCLUDE]
        rel = os.path.relpath(root, src_abs)
        dest_root = tgt_abs if rel == "." else os.path.join(tgt_abs, rel)
        os.makedirs(dest_root, exist_ok=True)
        for file in files:
            shutil.copy2(os.path.join(root, file), os.path.join(dest_root, file))
    print(f"[UPDATE] Synced new ApexVault v2 code to {tgt_abs}")

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--target", default=".", help="Path to old ApexVault site directory to update")
    parser.add_argument("--port", default="8000", help="Server port")
    parser.add_argument("--no-server", action="store_true", help="Only update & migrate, do not start server")
    args = parser.parse_args()

    here = os.path.dirname(os.path.abspath(__file__))
    sync_to_target(here, args.target)
    os.chdir(os.path.abspath(args.target))

    # Run schema init / auto-migration
    sys.path.insert(0, os.getcwd())
    import app as apex_app
    apex_app.init_db()
    print("[MIGRATE] Database schema verified and up to date.")

    if not args.no_server:
        print(f"[START] Launching ApexVault on http://127.0.0.1:{args.port}")
        subprocess.run([sys.executable, "-m", "uvicorn", "app:app", "--host", "0.0.0.0", "--port", args.port, "--reload"])

if __name__ == "__main__":
    main()
