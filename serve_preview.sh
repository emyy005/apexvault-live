#!/usr/bin/env bash
set -e
echo "Starting ApexVault Capital local preview on http://127.0.0.1:8080 ..."
python3 -m http.server 8080 --directory .
