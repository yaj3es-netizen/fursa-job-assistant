#!/bin/sh
# One full test pass: syntax check, build zip, unit+autofill tests, E2E against the UNZIPPED release artifact.
# Usage: sh tools/test-pass.sh <pass-number> [unit|e2e|all]
set -u
cd "$(dirname "$0")/.."
N=${1:-1}; WHAT=${2:-all}
mkdir -p test-output
if [ "$WHAT" = all ] || [ "$WHAT" = unit ]; then
  node tools/build.mjs > test-output/pass$N-build.log 2>&1; B=$?
  rm -rf /tmp/fursa-zip && mkdir -p /tmp/fursa-zip && unzip -q dist/fursa-*.zip -d /tmp/fursa-zip
  node tests/run-unit.mjs > test-output/pass$N-unit.log 2>&1; U=$?
  echo "pass $N $(date -u +%H:%M:%SZ) build=$([ $B = 0 ] && echo ok || echo FAIL) unit: $(tail -1 test-output/pass$N-unit.log)" >> test-output/passes.txt
fi
if [ "$WHAT" = all ] || [ "$WHAT" = e2e ]; then
  FURSA_EXT=/tmp/fursa-zip node tests/e2e.mjs > test-output/pass$N-e2e.log 2>&1
  echo "pass $N $(date -u +%H:%M:%SZ) e2e (unzipped release zip): $(tail -1 test-output/pass$N-e2e.log)" >> test-output/passes.txt
fi
tail -2 test-output/passes.txt
