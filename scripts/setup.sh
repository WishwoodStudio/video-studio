#!/bin/bash
# Cloud environment setup script (paste into the environment's setup script).
# Installs yt-dlp, faster-whisper, Remotion and HyperFrames into /opt/studio.
pip install -q yt-dlp faster-whisper pyyaml pillow || true
mkdir -p /opt/studio && cd /opt/studio
[ -f package.json ] || npm init -y >/dev/null
npm i --no-audit --no-fund remotion@4.0.548 @remotion/cli@4.0.548 @remotion/bundler@4.0.548 @remotion/renderer@4.0.548 react@19 react-dom@19 hyperframes@0.10.4 @fontsource/oswald d3-geo@3.1.1 topojson-client@3.1.0 topojson-server@3.0.1 topojson-simplify@3.0.3 || true
echo 'export REMOTION_CHROME=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell' > /etc/profile.d/studio.sh
