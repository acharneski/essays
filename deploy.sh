#!/usr/bin/env bash
set -euo pipefail

export AWS_PAGER=""
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR"

DRY_RUN=0
for arg in "$@"; do
  case "$arg" in
    --no-recurse) ;;
    --dry-run) DRY_RUN=1 ;;
    -h|--help) echo "Usage: ./deploy.sh [--no-recurse] [--dry-run]"; exit 0 ;;
    *) echo "Unknown argument: $arg" >&2; exit 2 ;;
  esac
done

./fixup.sh --no-recurse
npm run build

if [[ "$DRY_RUN" -eq 1 ]]; then
  echo "[dry-run] Would deploy essays via scripts/deploy.sh."
  exit 0
fi

SKIP_BUILD=1 bash scripts/deploy.sh
