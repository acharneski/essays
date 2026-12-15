#!/bin/bash
set -euo pipefail

pushd "$(dirname "$0")" > /dev/null
cd ..

npm run build

node scripts/s3-sync.cjs --prune

DISTRIBUTION_ID="${CLOUDFRONT_DISTRIBUTION_ID:-}"
if [ -z "$DISTRIBUTION_ID" ] && [ -d "terraform" ]; then
  DISTRIBUTION_ID="$(terraform -chdir=terraform output -raw cloudfront_distribution_id 2>/dev/null || true)"
fi

if [ -n "$DISTRIBUTION_ID" ]; then
  aws cloudfront create-invalidation \
    --distribution-id "$DISTRIBUTION_ID" \
    --paths "/*"
else
  echo "Skipping CloudFront invalidation (set CLOUDFRONT_DISTRIBUTION_ID or apply terraform/ first)."
fi

popd > /dev/null
