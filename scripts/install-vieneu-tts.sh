#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
APP_DIR="${ROOT_DIR}/providers/vieneu/app"

if [[ ! -f "${APP_DIR}/setup_sdk.sh" ]]; then
  echo "VieNeu source not found at ${APP_DIR}" >&2
  exit 1
fi

bash "${APP_DIR}/setup_sdk.sh"
