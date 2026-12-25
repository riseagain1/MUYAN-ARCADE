# Muyan Arcade release guide

## Repository boundaries

This repository serves a static website and two single-code AI lobby passes. It contains no private saves, game transcripts, chat API credentials or complete game scripts. OTHERLINE owns the game text and save formats. Each pass carries an explicit catalog so it can show a working menu before any game request.

The in-chat launcher is a set of instructions. Its behavior depends on the AI's QR, web and context capabilities. Use the website as a fallback. Only a deliberate ChatGPT shortcut puts a public launch request into a URL. The web client uses fixed static URLs and sends no player data. Never add personal context or tokens to a launch URL.

## Check and publish

Use Node 22+ and Python 3.11+. To preview locally, run `python3 -m http.server 8000` from the repository root. Browser integrity checks need HTTPS or localhost.

1. Preserve existing entries and stable numbers. Add a new game to `catalog.json` and both `launcher/*.txt` menus. Include a title, choice number, localized synopsis, cover, version source, complete game URLs and required boundaries. Keep 001 available. Use immutable numbered game files and a separate game version endpoint.
2. For lobby changes, bump the three-part number in `version.txt`, the prompts and the script/style query strings in `index.html` and `app.mjs`. Record the changes in `CHANGELOG.md`. Avoid changing previously published numbered releases.
3. Install Inkscape 1.4, Pillow, zxing-cpp 3.x, fontconfig, DejaVu Sans and Noto Sans CJK. Run `python3 tools/pass.py` to render the cards from `tools/cartridge.svg`. It checks the raw payload, compressed copies and smaller images. If the QR is full, revisit the lobby design. Never truncate a game or a lobby.
4. Run `node tools/build.mjs` to emit `edition.mjs`, `manifest.json` and the immutable language files and manifest in `releases/<version>/`. The builder refuses to overwrite a differing snapshot. Use the original released PNGs for checks on a machine with different fonts.
5. Run `node tools/build.mjs --check`, `node --test tests/core.mjs` and `python3 tests/cards.py`. For the browser suite install Python Playwright and its Chromium, then run `python3 tests/browser.py /path/to/otherline-gh-pages` against the local game checkout. The suite intercepts public requests, exercises failed and successful updates and checks both downloads. Set CHROMIUM for a custom executable.
6. Publish the same reviewed commit on main and gh-pages. Fast-forward only. Verify the Pages version, its manifest, both card downloads and the raw main version after cache propagation.

## Version behavior

The launcher checks its own public version on open. An older open page asks before refreshing. A fresh visit loads the published website. A confirmed update rechecks the offer, verifies the language snapshot and digest against the versioned and current manifests and checks the version again. A failed check leaves the current page available. Only a confirmed in-chat update requests the matching launcher snapshot, preserving the game.

Game selection reads the game's version, fetches the matching numbered edition and verifies its markers and required sections. The known edition has a pinned digest. Newer editions must also equal the game's full latest file. Version drift aborts the request. These consistency checks rely on trusted public origins. They do not authenticate a compromised publisher. Updating a saved game always belongs to the game, never the lobby.

## AI launch test

In fresh chats send the original PNG with 开机 or Start. Test the pass alone and the full launcher text separately. A capable chat should play a single silent inline intro before the lobby. Otherwise expect the text menu with 001 and /1 immediately. A code block, decorative image or a claim that playback finished does not verify animation. Test /文字 and /text before selection. Check that no game starts or dialogue appears before the complete rules are available.

Choose 001, pause, then resume the same game without replaying the introduction. Repeat with network access disabled, attach a complete game file and confirm that no shorter game starts. The prompt requests a display based on what the host can render. Actual chat clients may misread the card, omit menu items or fail to fetch public files. Test separately from browser and decoding tests.

The web lobby checks browser support itself. The optional Canvas animation draws inside the cabinet. It must never block the actual game controls. The browser suite covers autoplay, replay suppression, skip, reduced motion, missing Canvas or module, drawing failure and a script-free menu.
