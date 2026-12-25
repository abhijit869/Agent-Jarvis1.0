#!/usr/bin/env bash
# Runs the whole suite and prints errors, failures, and the verdict without hiding build failures.
set -uo pipefail
cd "$(dirname "$0")/tests/Jarvis.Tests" || exit 1
dotnet test --nologo -v n "$@" 2>&1 | tee /dev/stderr | grep -E "NETSDK[0-9]+|Build FAILED|error |\[FAIL\]|Failure|Expected|Actual|Exception :|CoreTests\.cs\(|Tests\.cs\(|Total tests|Passed:|Failed:|^     (Passed|Failed)" | grep -v "Stack Trace" | sort -u | head -n "${LINES_MAX:-40}"
status=${PIPESTATUS[0]}
exit "$status"
