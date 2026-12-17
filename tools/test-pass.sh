#!/bin/sh
# One full test pass: build zip → unit + autofill → E2E (v1.0 flows) → E2E-v11 (simple mode, AI rotation, auto-step…),
# all against the UNZIPPED release artifact. Usage: sh tools/test-pass.sh <pass-number>
set -u
cd "$(dirname "$0")/.."
N=${1:-1}
V=$(node -p "require('./extension/manifest.json').version")
mkdir -p test-output
node tools/build.mjs > test-output/pass$N-build.log 2>&1; B=$?
rm -rf /tmp/fursa-zip && mkdir -p /tmp/fursa-zip && unzip -q dist/fursa-$V.zip -d /tmp/fursa-zip
node tests/run-unit.mjs > test-output/pass$N-unit.log 2>&1
FURSA_EXT=/tmp/fursa-zip node tests/e2e.mjs > test-output/pass$N-e2e.log 2>&1
FURSA_EXT=/tmp/fursa-zip node tests/e2e-v11.mjs > test-output/pass$N-e2e11.log 2>&1
echo "pass $N $(date -u +%H:%M:%SZ) v$V build=$([ $B = 0 ] && echo ok || echo FAIL) | $(tail -1 test-output/pass$N-unit.log) | $(tail -1 test-output/pass$N-e2e.log) | $(tail -1 test-output/pass$N-e2e11.log)" >> test-output/passes-v11.txt
tail -1 test-output/passes-v11.txt
