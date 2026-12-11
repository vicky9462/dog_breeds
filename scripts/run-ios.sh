#!/usr/bin/env bash
set -euo pipefail

if [[ -d /Applications/Xcode.app/Contents/Developer ]]; then
  export DEVELOPER_DIR="/Applications/Xcode.app/Contents/Developer"
elif [[ -d /Applications/Xcode-beta.app/Contents/Developer ]]; then
  export DEVELOPER_DIR="/Applications/Xcode-beta.app/Contents/Developer"
elif [[ -d "${HOME}/Downloads/Xcode-beta.app/Contents/Developer" ]]; then
  export DEVELOPER_DIR="${HOME}/Downloads/Xcode-beta.app/Contents/Developer"
else
  echo "Xcode not found under /Applications or ~/Downloads." >&2
  exit 1
fi

export PATH="${DEVELOPER_DIR}/usr/bin:${PATH}"

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
SIMULATOR_APP="${DEVELOPER_DIR}/Applications/Simulator.app"
RN_CLI="${ROOT_DIR}/node_modules/.bin/react-native"

if [[ -d "${SIMULATOR_APP}" ]]; then
  exec "${RN_CLI}" run-ios "$@"
fi

echo "Simulator.app not found inside Xcode; building with xcodebuild + simctl (booted simulator)." >&2

UUID_PATTERN='[0-9A-F]{8}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{12}'

UDID="$(xcrun simctl list devices booted | grep -Eo "${UUID_PATTERN}" | head -1 || true)"

if [[ -z "${UDID}" ]]; then
  UDID="$(xcrun simctl list devices available | grep iPhone | grep -Eo "${UUID_PATTERN}" | head -1 || true)"
  if [[ -n "${UDID}" ]]; then
    xcrun simctl boot "${UDID}" 2>/dev/null || true
  fi
fi

if [[ -z "${UDID}" ]]; then
  echo "No iOS simulator found. Open Xcode and install an iOS simulator runtime." >&2
  exit 1
fi

DERIVED_DATA="${ROOT_DIR}/ios/build/DerivedData"
mkdir -p "${DERIVED_DATA}"

cd "${ROOT_DIR}/ios"
xcodebuild \
  -workspace TripareDogBreeds.xcworkspace \
  -scheme TripareDogBreeds \
  -configuration Debug \
  -sdk iphonesimulator \
  -destination "id=${UDID}" \
  -derivedDataPath "${DERIVED_DATA}" \
  build

APP_PATH="$(find "${DERIVED_DATA}/Build/Products/Debug-iphonesimulator" -maxdepth 1 -name '*.app' -print -quit)"
if [[ -z "${APP_PATH}" || ! -d "${APP_PATH}" ]]; then
  echo "Build succeeded but no .app was found under DerivedData." >&2
  exit 1
fi

xcrun simctl install "${UDID}" "${APP_PATH}"
BUNDLE_ID="$(/usr/libexec/PlistBuddy -c 'Print:CFBundleIdentifier' "${APP_PATH}/Info.plist")"
xcrun simctl launch "${UDID}" "${BUNDLE_ID}"

echo "Installed and launched ${BUNDLE_ID} on simulator ${UDID}" >&2
echo "Metro must be running (npm start) for the JS bundle to load." >&2