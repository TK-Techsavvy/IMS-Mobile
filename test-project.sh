#!/usr/bin/env bash

set -u
set -o pipefail

PASSED=0
FAILED=0

run_check() {
    local title="$1"
    shift

    echo ""
    echo "========================================"
    echo "$title"
    echo "========================================"

    if "$@"; then
        echo "[PASS] $title"
        PASSED=$((PASSED + 1))
    else
        echo "[FAIL] $title"
        FAILED=$((FAILED + 1))
    fi
}

echo "IMS MOBILE SYSTEM VERIFICATION"

cd "$(dirname "$0")" || exit 1

run_check \
    "Node.js installation" \
    node --version

run_check \
    "NPM installation" \
    npm --version

run_check \
    "Project consistency audit" \
    node audit-project.js

run_check \
    "Installed dependencies" \
    npm ls --depth=0

run_check \
    "Expo dependency compatibility" \
    npx expo install --check

run_check \
    "Expo Doctor" \
    npx expo-doctor

run_check \
    "Expo Android configuration" \
    npx expo config --type public

run_check \
    "Android JavaScript bundle" \
    npx expo export \
        --platform android \
        --output-dir dist-verification

echo ""
echo "========================================"
echo "VERIFICATION SUMMARY"
echo "========================================"

echo "Passed checks: $PASSED"
echo "Failed checks: $FAILED"

if [ "$FAILED" -eq 0 ]; then
    echo "Automated verification passed."
    echo "Physical device testing is still required."
    exit 0
else
    echo "Resolve failed checks before deployment."
    exit 1
fi