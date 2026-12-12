#!/usr/bin/env bash
# One-time setup script for Oracle Cloud Always-Free Ubuntu (ARM64 / x86_64)
set -euo pipefail

echo "=== 1. System packages (ffmpeg, python3, nodejs, chromium) ==="
sudo apt-get update -y
sudo apt-get install -y git ffmpeg python3 python3-pip python3-venv curl unzip chromium-browser

if ! command -v node >/dev/null 2>&1; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
  sudo apt-get install -y nodejs
fi

echo "=== 2. Python virtualenvs ==="
python3 -m venv tools/astro_venv
tools/astro_venv/bin/pip install --upgrade pip
tools/astro_venv/bin/pip install -r tools/astro_requirements.txt

python3 -m venv tools/tts_venv
tools/tts_venv/bin/pip install --upgrade pip
tools/tts_venv/bin/pip install -r tools/tts_requirements.txt

echo "=== 3. Studio (Remotion / Node) ==="
(cd studio && npm ci)

echo "=== 4. Done ==="
echo "Next: copy config/instagram.json, authenticate gdrive, and add your daily cron job."
