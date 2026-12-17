#!/usr/bin/env bash
# Run the e2e tests against the live site. Each run's results (screenshots and
# traces of failed tests) go to their own dated folder, so a rerun can't
# delete an earlier failure (#44). Extra arguments go to Playwright, e.g.
#   scripts/test-live.sh -g "Back leaves the store" --repeat-each 30
# Exit code: Playwright's (0 = all passed).
set -euo pipefail
cd "$(dirname "$0")/.."

out="test-results-live/$(date +%Y-%m-%d_%H-%M-%S)"
echo "Screenshots and traces of any failed test go to: $out"
npx playwright test -c playwright.live.config.ts --output "$out" "$@"
