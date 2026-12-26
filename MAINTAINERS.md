# Muyan Arcade release guide

## Repository boundaries

This repository serves a static website and two single-code AI lobby passes. It contains no private saves, game transcripts, chat API credentials or complete game scripts. OTHERLINE owns the game text and save formats. Each pass carries an explicit catalog so it can show a working menu before any game request.

The in-chat launcher is a set of instructions. Its behavior depends on the AI's QR, web and context capabilities. Use the website as a fallback. The two public entry points are the pass and game ticket PNGs. The web client uses fixed static URLs and sends no player data. Never add personal context or tokens to a launch URL.

## Check and publish

Use Node 22+ and Python 3.11+. To preview locally, run `python3 -m http.server 8000` from the repository root. Browser integrity checks need HTTPS or localhost.

1. Preserve existing entries and stable numbers. Add a new game to `catalog.json` and both `launcher/*.txt` menus. Include a title, unique three-digit number (001–999), localized synopsis, cover, version source, complete game URLs and required boundaries. Reserve 001 for OTHERLINE. Use `/` followed by the exact catalog number in the menu and the matching load rule. Keep leading zeros when reordering games. Use immutable numbered game files and a separate game version endpoint.
2. For lobby changes, bump the three-part number in `version.txt`, the prompts and the script/style query strings in `index.html` and `app.mjs`, plus the version label in `inline/index.html`. Record the changes in `CHANGELOG.md`. Avoid changing previously published numbered releases.
3. Install Inkscape 1.4, Pillow, zxing-cpp 3.x, fontconfig, DejaVu Sans and Noto Sans CJK. Run `python3 tools/pass.py` to render the cards from `tools/cartridge.svg`. It checks the raw payload, compressed copies and smaller images. If the QR is full, revisit the lobby design. Never truncate a game or a lobby.
4. Run `node tools/build.mjs` to emit `edition.mjs`, `manifest.json` and the immutable language files and manifest in `releases/<version>/`. The builder refuses to overwrite a differing snapshot. Use the original released PNGs for checks on a machine with different fonts.
5. Run `node tools/build.mjs --check`, `node --test tests/core.mjs` and `python3 tests/cards.py`. For the browser suite install Python Playwright and its Chromium, then run `python3 tests/browser.py /path/to/otherline-gh-pages` against the local game checkout. The suite intercepts public requests, exercises failed and successful updates and checks both downloads. Set CHROMIUM for a custom executable.
6. Publish the same reviewed commit on main and gh-pages. Fast-forward only. Verify the Pages version, its manifest, both card downloads and the raw main version after cache propagation.

## Version behavior

The web lobby checks for updates on open. Chat boot is offline. In chat the automatic lobby check can accompany the first game selection without delaying it. The explicit update command still works. An older open page asks before refreshing. A fresh visit loads the published website. A confirmed update rechecks the offer, verifies the language snapshot and digest against the versioned and current manifests and checks the version again. A failed check leaves the current page available. Only a confirmed in-chat update requests the matching launcher snapshot, preserving the game.

The web cabinet sends players to the matching ticket page. In the chat lobby, /001 loads the complete OTHERLINE game and checks its markers. The catalog verifier checks the two published editions and their required sections. The known edition has a pinned digest. Newer editions must also equal the game's full latest file. Version drift aborts the request. These consistency checks rely on trusted public origins. They do not authenticate a compromised publisher. Updating a saved game always belongs to the game, never the lobby.

## AI launch test

In fresh chats send the original PNG alone and then with 开机 or Start. Check both languages. Count a usable lobby only if 001 and /001 appear before play. Test /文字 and /text. Record explanations, omissions, or simulated playback separately. Launching the game also requires reading the complete rules. Check that /1, /01, 1 and unknown IDs only redraw the lobby. Launch with /001, then pause and resume. When loading fails, request the original game ticket PNG and stay in the lobby.

Keep the recovery commands hidden from menus, help, pass labels and the website. Test standalone `/拆信` and `/letter` for the corresponding `#receive` link without any card contents in the URL. Confirm that a shared image alone still takes priority over the lobby. Confirm the lobby never tries to read a letter as a save. With a fictional story card, check direct reader entry, `/1` to read, pause in the lobby, resume the letter, then `/5` to start fresh. Test the reader link on an unreadable card. Ensure the current web UI never offers to copy or download a prompt.

For letters, verify the full numbered release is read on open, before the reader menu. No duplicate fetch is needed if a complete game came with the letter. Verify that the correct language, edition and end marker are present. Match the first reply against the exact line following standalone 【来信台标】 or 【READER ID】 in the game file. Never put its value in the pass. Block the edition fetch or truncate the response for a separate fallback test. A card alone without a full attachment or fetched rules must report Lite. Reject any inferred station name. Exercise /5 in both cases. Keep /4 visible in both menus and check the unavailable label in Lite or when the chat cannot produce and verify MP4. Select /4, then reopen the menu and check that /4 remains visible. With the full rules loaded and no video tools, use /4 then /5. Verify that the full opening matches the game file exactly, with no fallback to Lite. Repeat in Lite and confirm the original mode stays unchanged. Test current MA1 letters, a 19.7 letter opened in the current launcher and a standalone older card separately. Never send a story to the public file host.

The only application metadata in the PNG is MA_LOBBY, identical to the QR. Display only the menu on chat boot and return. No media lookup, inline previews, links, files, loading messages or browsing on that path. Test the actual PNG and a JPEG without metadata. Keep the intro on the website. No startup film commands or player URLs belong on a chat pass. Confirm the image alone opens the menu and that `/001` works. The letter film command `/4` is independent. A chat upgrade cannot rewrite a previously saved PNG.

Run `python3 tests/inline.py` with Chromium and H.264 support. The static player uses only `assets/boot-v1.mp4` (9 s, silent, 9:16). Require frame callbacks before exposing the video, a first-frame timeout, a midstream watchdog, an absolute deadline and an always-available text menu. To change the clip use a new filename. The main web cabinet has its own shipped landscape animation and does not fetch the portrait film.

The web lobby checks browser support itself. The optional Canvas animation draws inside the cabinet. It must never block the actual game controls. The browser suite covers autoplay, replay suppression, skip, reduced motion, missing Canvas or module, drawing failure and a script-free menu.
