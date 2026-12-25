# Muyan Arcade release guide

## Repository boundaries

This repository serves a static website and two single-code AI lobby passes. It contains no private saves, game transcripts, chat API credentials or complete game scripts. OTHERLINE owns the game text and save formats. Each pass carries an explicit catalog so it can show a working menu before any game request.

The in-chat launcher is a set of instructions. Its behavior depends on the AI's QR, web and context capabilities. Use the website as a fallback. Only a deliberate ChatGPT shortcut puts a public launch request into a URL. The web client uses fixed static URLs and sends no player data. Never add personal context or tokens to a launch URL.

## Check and publish

Use Node 22+ and Python 3.11+. To preview locally, run `python3 -m http.server 8000` from the repository root. Browser integrity checks need HTTPS or localhost.

1. Preserve existing entries and stable numbers. Add a new game to `catalog.json` and both `launcher/*.txt` menus. Include a title, choice number, localized synopsis, cover, version source, complete game URLs and required boundaries. Keep 001 available. Use immutable numbered game files and a separate game version endpoint.
2. For lobby changes, bump the three-part number in `version.txt`, the prompts and the script/style query strings in `index.html` and `app.mjs`. Record the changes in `CHANGELOG.md`. Avoid changing previously published numbered releases.
3. Install Pillow, zxing-cpp 3.x, fontconfig, DejaVu Sans and Noto Sans CJK. Run `python3 tools/pass.py` to rebuild the cards. It checks the raw payload, compressed copies and smaller images. If the QR is full, revisit the lobby design. Never truncate a game or a lobby.
4. Run `node tools/build.mjs` to emit `edition.mjs`, `manifest.json` and the immutable language files and manifest in `releases/<version>/`. The builder refuses to overwrite a differing snapshot. Use the original released PNGs for checks on a machine with different fonts.
5. Run `node tools/build.mjs --check`, `node --test tests/core.mjs` and `python3 tests/cards.py`. For the browser suite install Python Playwright and its Chromium, then run `python3 tests/browser.py /path/to/otherline-gh-pages` against the local game checkout. The suite intercepts public requests, exercises failed and successful updates and checks both downloads. Set CHROMIUM for a custom executable.
6. Publish the same reviewed commit on main and gh-pages. Fast-forward only. Verify the Pages version, its manifest, both card downloads and the raw main version after cache propagation.

## Version behavior

The launcher checks its own public version on open. An older open page asks before refreshing. A fresh visit loads the published website. A confirmed update rechecks the offer, verifies the language snapshot and digest against the versioned and current manifests and checks the version again. A failed check leaves the current page available. Only a confirmed in-chat update requests the matching launcher snapshot, preserving the game.

Game selection reads the game's version, fetches the matching numbered edition and verifies its markers and required sections. The known edition has a pinned digest. Newer editions must also equal the game's full latest file. Version drift aborts the request. These consistency checks rely on trusted public origins. They do not authenticate a compromised publisher. Updating a saved game always belongs to the game, never the lobby.

## AI launch test

In fresh chats send each original PNG without a caption. Expect only the menu. Choose 001, pause, then resume the exact conversation. Repeat with network access disabled, attach a complete game file and confirm that no shorter game starts. Test actual target assistants separately because browser and decoding tests cannot guarantee AI behavior.
