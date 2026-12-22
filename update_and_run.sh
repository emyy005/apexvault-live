#!/usr/bin/env bash
set -e
pip install -r requirements.txt
python3 update_and_run.py "$@"
