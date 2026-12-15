#!/usr/bin/env bash
set -euo pipefail

# End-to-end re-render script for the how-we-are-building-hal presentation video.
# Pipeline:
#   1. Compile & verify presentation.html from storyboard.json
#   2. Install Playwright e2e dependencies (if needed)
#   3. Record narrated Playwright walkthrough (reuses .tts-cache/)
#   4. Build, lint, and render final MP4 via HyperFrames (video/render.mjs)

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd -- "${SCRIPT_DIR}/../../.." && pwd)"
VIDEO_DIR="$(cd -- "${SCRIPT_DIR}/video" && pwd)"
E2E_DIR="${VIDEO_DIR}/e2e"

BUILD_DECK="${REPO_ROOT}/.agents/skills/cognotik-essay-persuasive-essay-presentation/scripts/build-presentation.mjs"
VERIFY_DECK="${REPO_ROOT}/.agents/skills/cognotik-essay-persuasive-essay-presentation/scripts/verify-presentation.mjs"

SKIP_DECK=0
SKIP_RECORD=0
FAST_ONLY=0

usage() {
  cat <<EOF
Usage: $(basename "$0") [options]

Rebuild the HTML presentation, record the narrated Playwright walkthrough,
and render the final HyperFrames MP4 video.

Options:
  --skip-deck     Skip rebuilding and verifying presentation.html
  --skip-record   Skip Playwright recording (re-render MP4 from existing video/report/video.mp4)
  --fast          Rebuild deck + run fast Playwright verification (DEMO_VIDEO=0), skip MP4 render
  -h, --help      Show this help message
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --skip-deck)
      SKIP_DECK=1
      shift
      ;;
    --skip-record)
      SKIP_RECORD=1
      shift
      ;;
    --fast)
      FAST_ONLY=1
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "Unknown option: $1" >&2
      usage >&2
      exit 1
      ;;
  esac
done

if [[ "${SKIP_DECK}" -eq 0 ]]; then
  echo "==> [1/4] Building presentation.html and narration.json from storyboard.json..."
  node "${BUILD_DECK}" \
    --storyboard "${SCRIPT_DIR}/storyboard.json" \
    --out "${SCRIPT_DIR}/presentation.html" \
    --narration-out "${SCRIPT_DIR}/narration.json"

  echo "==> [2/4] Verifying presentation rhetoric, cognitive load, narration, and accessibility..."
  node "${VERIFY_DECK}" \
    --storyboard "${SCRIPT_DIR}/storyboard.json" \
    --html "${SCRIPT_DIR}/presentation.html" \
    --narration "${SCRIPT_DIR}/narration.json"
else
  echo "==> Skipping deck build and verification (--skip-deck)"
fi

if [[ ! -d "${E2E_DIR}/node_modules" ]]; then
  echo "==> Installing Playwright e2e dependencies..."
  (cd "${E2E_DIR}" && npm install)
fi

if [[ "${FAST_ONLY}" -eq 1 ]]; then
  echo "==> [3/3] Running fast Playwright slide verification (DEMO_VIDEO=0)..."
  (cd "${E2E_DIR}" && npm run record:fast)
  echo "==> Fast verification complete."
  exit 0
fi

if [[ "${SKIP_RECORD}" -eq 0 ]]; then
  echo "==> [3/4] Recording narrated Playwright walkthrough (DEMO_VIDEO=1)..."
  (cd "${E2E_DIR}" && npm run record)
else
  echo "==> Skipping Playwright recording (--skip-record)"
fi

echo "==> [4/4] Building, checking, and rendering final MP4 via HyperFrames..."
(cd "${VIDEO_DIR}" && node render.mjs)

echo "==> Done! Output: ${SCRIPT_DIR}/how-we-are-building-hal-presentation.mp4"
