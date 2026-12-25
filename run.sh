#!/usr/bin/env bash
# Builds the core and tools into dist/app and the screen into dist/v2. Usage: ./run.sh [--build-only]
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p dist
EXTRA=()
IS_WIN=0
case "$(uname -s)" in
  MINGW*|MSYS*|CYGWIN*) IS_WIN=1 ;;
  *) EXTRA=(-p:EnableWindowsTargeting=true) ;;
esac
for p in Jarvis.Shell Jarvis.Service Jarvis.Cli Jarvis.Control; do
  echo "Building src/$p..."
  dotnet build "src/$p" -c Release -v q --nologo "${EXTRA[@]}" -o dist/app
done
echo "Building src/Jarvis.Spatial..."
dotnet build src/Jarvis.Spatial -c Release -v q --nologo "${EXTRA[@]}" -o dist/v2
if [ "${1:-}" != "--build-only" ]; then
  if [ "$IS_WIN" -eq 1 ]; then
    ./dist/v2/JarvisSpatial.exe &
  else
    echo "Built for Windows in dist/app and dist/v2. Running JarvisSpatial.exe requires Windows 10/11."
  fi
fi
