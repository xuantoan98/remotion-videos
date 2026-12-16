#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
APP_DIR="${ROOT_DIR}/providers/vieneu/app"
PYTHON="${APP_DIR}/.venv/bin/python"

if [[ ! -x "${PYTHON}" ]]; then
  echo "VieNeu virtualenv is missing. Run: bash scripts/install-vieneu-tts.sh" >&2
  exit 1
fi

exec "${PYTHON}" "${APP_DIR}/server.py" --host 127.0.0.1 --port 8787
