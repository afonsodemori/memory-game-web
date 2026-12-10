#!/usr/bin/env bash
set -euo pipefail

sudo chown vscode:vscode /memory-game-web/node_modules

# Headless Chromium for the Playwright MCP server (.mcp.json). Install it with
# the Playwright CLI bundled in the same @playwright/mcp version, so the browser
# build matches; keep both versions in step.
npx -y -p @playwright/mcp@0.0.86 playwright install --with-deps chromium
