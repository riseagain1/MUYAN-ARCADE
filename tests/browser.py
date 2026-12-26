"""Run the public launcher against local game files, with no outbound network.

  pip install playwright
  playwright install chromium
  python tests/browser.py /path/to/otherline-gh-pages [--screenshots /tmp/arcade]

Set CHROMIUM to an existing browser executable to skip playwright install.
The fixture checkout contains both numbered editions pinned in catalog.json.
"""
import argparse
import json
import os
import re
import threading
from functools import partial
from hashlib import sha256
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import parse_qs, urlsplit

from playwright.sync_api import expect, sync_playwright

SITE = Path(__file__).resolve().parents[1]
GAME_SITE = 'https://riseagain1.github.io/otherline/'
GAME_ROOT = GAME_SITE + 'update/'
GAME_RELEASE = json.loads((SITE / 'catalog.json').read_bytes())[0]['known']
ARCADE_VERSION = (SITE / 'version.txt').read_text(encoding='utf8').strip()
ARC_RELEASE = ARCADE_VERSION.split()[-1]
HIDDEN_COMMANDS = re.compile(r'/(拆信|letter\b|动画|intro\b)', re.I)


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def run(page, origin, fixture, output):
    copies = {lang: (fixture / 'update' / path / f'v{GAME_RELEASE}.txt').read_bytes()
              for lang, path in [('zh', ''), ('en', 'en')]}
    for lang, marker in [('zh', '【来信台标】'), ('en', '【READER ID】')]:
        lines = copies[lang].decode('utf8').splitlines()
        assert lines.count(marker) == 1
        station = lines[lines.index(marker) + 1].split(' · ', 1)[1].strip()
        assert station and station not in (SITE / 'edition.mjs').read_text(encoding='utf8')
    seen = []
    errors = []
    offer = ARCADE_VERSION
    # Exercise numeric comparisons across a digit boundary (0.1.0 → 0.10.0).
    major, minor, _patch = map(int, ARC_RELEASE.split('.'))
    release = f'{major}.{minor + 9}.0'
    valid = False
    release_folder = f'/releases/{release}/'

    def revised(name):
        return (SITE / name).read_text(encoding='utf8').replace(ARC_RELEASE, release)

    def intercept(route):
        request = route.request
        uri = urlsplit(request.url)
        path = uri.path
        if uri.scheme in ('data', 'blob'):
            return route.continue_()
        seen.append(path)

        def text_response(body):
            route.fulfill(body=body, content_type='text/plain; charset=utf-8',
                          headers={'Access-Control-Allow-Origin': '*'})

        if request.method == 'GET' and request.post_data is None:
            if request.url.startswith(origin + '/'):
                if path == '/version.txt':
                    if offer is None:
                        return route.abort()
                    return text_response(offer + '\n')
                if path in (release_folder + 'manifest.json', '/manifest.json'):
                    manifest = json.loads((SITE / 'manifest.json').read_bytes())
                    manifest['version'] = release
                    # The initial offer intentionally has a stale digest.
                    if valid:
                        for lang in ('zh', 'en'):
                            data = revised('launcher/' + lang + '.txt')
                            manifest['prompts'][lang] = sha256(data.encode('utf8')).hexdigest()
                    return text_response(json.dumps(manifest))
                if path == release_folder + 'en.txt':
                    return text_response(revised('launcher/en.txt'))
                if valid and path == '/edition.mjs':
                    return route.fulfill(body=revised('edition.mjs'), content_type='application/javascript')
                return route.continue_()
        errors.append(f'Unexpected request {request.method} {request.url}')
        return route.abort()

    page.context.route('**/*', intercept)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_default_timeout(6500)

    def ui(name):
        return page.locator('#' + name)

    def screenshot(label):
        if output:
            output.mkdir(parents=True, exist_ok=True)
            page.screenshot(path=output / (label + '.png'), full_page=True)

    def widths(label):
        for w in (320, 390, 1280):
            page.set_viewport_size({'width': w, 'height': 844})
            actual = page.evaluate('document.documentElement.scrollWidth')
            assert actual <= w, f'{label} overflows by {actual-w}px at {w}px'
            if w != 320:
                screenshot(f'{label}-{w}')
        page.set_viewport_size({'width': 390, 'height': 844})

    def download(action):
        with page.expect_download() as result:
            ui(action).click()
        with TemporaryDirectory() as temp:
            path = Path(temp) / 'file'
            result.value.save_as(path)
            return path.read_bytes()

    def lobby(lang, *, default=False):
        seen.clear()
        page.goto(origin + '/' + ('' if default else '?lang=' + lang), wait_until='networkidle')
        expect(page.locator('html')).to_have_attribute('lang', re.compile('^' + lang))
        expect(ui('choose')).to_be_visible()
        expect(page.locator('#download, #copy, #text, #copyGame, #manualCopy, #gameChat, textarea')).to_have_count(0)
        expect(page.locator('a[href*=".txt"], a[href*="?q="]')).to_have_count(0)
        expect(ui('intro')).to_have_attribute('href', 'inline/' + ('?lang=en' if lang == 'en' else ''))
        expect(ui('version')).to_contain_text(ARC_RELEASE)
        expect(ui('tip')).to_contain_text('/001')
        expect(ui('tip')).not_to_contain_text('/1')
        expect(ui('record')).to_contain_text('私人存档原图' if lang == 'zh' else 'original private PNG')
        expect(ui('record')).not_to_contain_text('/001')
        expect(ui('models')).to_be_visible()
        expect(ui('models')).to_contain_text('选哪个模型' if lang == 'zh' else 'Which model')
        folder = '' if lang == 'zh' else 'en/'
        expect(ui('models')).to_have_attribute('href', GAME_ROOT + folder + 'models.html')
        expect(page.locator('#receive, a[href*="#receive"]')).to_have_count(0)
        expect(page.locator('body')).not_to_contain_text(HIDDEN_COMMANDS)
        expect(ui('modelTip')).to_contain_text('GPT-6.2')
        expect(ui('modelTip')).to_contain_text('GPT-6 Luna')
        assert '/version.txt' in seen, 'No automatic arcade version check'
        assert not any(path.startswith('/otherline/') for path in seen), seen

    def launch(lang):
        # The game site owns the edition and ticket check. The link must land
        # on its image dialog, without a hidden download or a prompt in a URL.
        assert not any(path.startswith('/otherline/') for path in seen), seen
        expect(ui('choose')).to_have_attribute('href', GAME_SITE + ('#play' if lang == 'zh' else '#play-en'))
        expect(ui('choose')).to_have_text('获取游戏主票' if lang == 'zh' else 'Get game ticket')

    def check():
        start = len(seen)
        with page.expect_request(lambda req: urlsplit(req.url).path == '/version.txt'):
            ui('check').click()
        expect(ui('check')).to_be_enabled()
        assert '/version.txt' in seen[start:]

    lobby('zh', default=True)
    ui('lang').click()
    expect(page.locator('html')).to_have_attribute('lang', re.compile('^en'))
    expect(ui('choose')).to_be_visible()
    assert not any(path.startswith('/otherline/') for path in seen)

    for language in ('zh', 'en'):
        lobby(language)
        widths('lobby-' + language)
        check()
        expect(ui('upgrade')).not_to_be_visible()
        ui('help').click()
        expect(ui('guide')).to_be_visible()
        recovery = '/文字' if language == 'zh' else '/text'
        expect(ui('guide')).to_contain_text(recovery)
        expect(ui('guide').locator('p').nth(1)).to_contain_text('/001')
        restore = ui('guide').locator('p').nth(3)
        expect(restore).to_contain_text('/存档' if language == 'zh' else '/save')
        expect(restore).to_contain_text('进度和读档器' if language == 'zh' else 'progress and a reader')
        expect(restore).to_contain_text('在刚发存档图的新对话里补发同版主票' if language == 'zh' else 'matching ticket in the same chat')
        expect(restore).to_contain_text('完整 JSON 和同版主票原图放在同一条消息里' if language == 'zh' else 'JSON and matching ticket together')
        expect(restore).not_to_contain_text('/001')
        expect(ui('guide').locator('p').nth(4)).to_contain_text('/1')
        expect(ui('guide')).not_to_contain_text(HIDDEN_COMMANDS)
        expect(ui('guide')).to_contain_text('电台名' if language == 'zh' else 'station name')
        expect(ui('guide')).to_contain_text('已加载的完整版仍可用' if language == 'zh' else 'stays in Full')
        expect(ui('guide')).to_contain_text('/4 看短片' if language == 'zh' else '/4 stays visible')
        expect(ui('guide')).to_contain_text('/5')
        expect(ui('guide')).to_contain_text('/回顾 2' if language == 'zh' else '/recap 2')
        expect(ui('guide')).to_contain_text('/配置' if language == 'zh' else '/models')
        expect(ui('guide')).to_contain_text('文字大厅' if language == 'zh' else 'text lobby')
        call_controls = (['/保持连接', '/允许一次', '/约好', '/接听', '/仅局内', '/来电', '/挂断', '/退出', '/切断连接 2', '/重新连接 2']
                         if language == 'zh' else
                         ['/connect', '/once', '/book', '/answer', '/local', '/calls', '/hangup', '/exit', '/disconnect 2', '/reconnect 2'])
        for command in [*call_controls, 'Scheduled']:
            expect(ui('guide')).to_contain_text(command)
        page.keyboard.press('Escape')
        expect(ui('guide')).not_to_be_visible()
        ui('pass').click()
        expect(ui('getPass')).to_be_visible()
        expect(ui('how')).to_contain_text(recovery)
        expect(ui('how')).to_contain_text('/001')
        assert ui('ticket').get_attribute('src') == f'assets/pass-{language}.png?v={ARC_RELEASE}'
        assert ui('getPass').get_attribute('href') == ui('ticket').get_attribute('src')
        expect(ui('chat')).to_have_attribute('href','https://chatgpt.com/')
        expect(ui('how')).not_to_contain_text(HIDDEN_COMMANDS)
        widths('pass-' + language)
        image = download('getPass')
        assert image == (SITE / 'assets' / f'pass-{language}.png').read_bytes()
        assert not any(path.endswith('.mp4') for path in seen), 'Chat intro fetched by web lobby'
        page.keyboard.press('Escape')
        expect(ui('getPass')).not_to_be_visible()
        launch(language)
    print('PASS lobby, language, layout, checks, original PNG downloads and localized ticket links')

    offer = None
    lobby('en')
    check()
    expect(ui('upgrade')).not_to_be_visible()
    expect(ui('status')).not_to_contain_text(re.compile('up to date|latest version', re.I))
    offer = 'MUYAN ARCADE ' + release
    check()
    expect(ui('upgrade')).to_be_visible()
    assert not any(path.startswith(release_folder) for path in seen), 'Silent upgrade'
    screenshot('offer')
    with page.expect_response(lambda res: urlsplit(res.url).path == release_folder + 'en.txt'):
        ui('upgrade').click()
    expect(ui('upgrade')).not_to_be_visible()
    expect(ui('version')).to_contain_text(ARC_RELEASE)
    assert '/manifest.json' not in seen, 'Upgrade progressed past a corrupted release'
    expect(ui('choose')).to_be_visible()
    assert not any(path.startswith('/otherline/') for path in seen)
    launch('en')
    print('PASS offline version check, explicit offer and recovery after mismatched release')

    valid = True
    seen.clear()
    check()
    expect(ui('upgrade')).to_be_visible()
    expect(ui('version')).to_contain_text(ARC_RELEASE)
    assert not any(path.startswith(release_folder) for path in seen), 'Silent upgrade'
    with page.expect_navigation(wait_until='networkidle'):
        ui('upgrade').click()
    expect(ui('version')).to_contain_text(release)
    expect(ui('upgrade')).not_to_be_visible()
    expect(ui('choose')).to_be_visible()
    assert release_folder + 'manifest.json' in seen and '/manifest.json' in seen
    assert not any(path.startswith('/otherline/') for path in seen)
    params = parse_qs(urlsplit(page.url).query)
    assert params.get('lang') == ['en'] and params.get('release') == [release]
    assert not errors, errors
    print(f'PASS explicit lobby upgrade {ARC_RELEASE} to {release}, language retained, no game prefetch')


def check_modes(browser, origin, output):
    """The only inputs to mode selection are local display capabilities."""
    for mode in ('graphics', 'blocked-storage', 'back', 'reduced', 'no-canvas', 'no-module', 'frame-failure', 'no-js'):
        page = browser.new_page(viewport={'width': 390, 'height': 844},
                                java_script_enabled=mode != 'no-js',
                                reduced_motion='reduce' if mode == 'reduced' else 'no-preference',
                                service_workers='block')
        page.set_default_timeout(5000)
        errors = []
        requests = []
        page.on('pageerror', lambda error: errors.append(str(error)))

        def offline(route):
            url = route.request.url
            if not url.startswith(origin + '/'):
                errors.append(url)
                return route.abort()
            path = urlsplit(url).path
            requests.append(path)
            if mode == 'no-module' and path == '/boot.mjs':
                return route.abort()
            route.continue_()

        page.route('**/*', offline)
        if mode == 'no-canvas':
            page.add_init_script('HTMLCanvasElement.prototype.getContext=()=>null')
        if mode == 'frame-failure':
            page.add_init_script("""let i=0
              const draw=CanvasRenderingContext2D.prototype.drawImage
              CanvasRenderingContext2D.prototype.drawImage=function(...args){
                if(++i>3)throw Error('frame failure')
                return draw.apply(this,args)
              }""")
        if mode == 'graphics':
            page.clock.install()
        if mode == 'blocked-storage':
            page.add_init_script("Object.defineProperty(window,'sessionStorage',{get(){throw Error('storage unavailable')}})")
        page.goto(origin + ('/?from=intro' if mode == 'back' else '/'), wait_until='networkidle')
        if mode == 'no-js':
            expect(page.locator('#plain')).to_be_visible()
            expect(page.locator('#plain a[href*=".txt"], #plain a[href*="#receive"]')).to_have_count(0)
            expect(page.locator('#plain')).not_to_contain_text(HIDDEN_COMMANDS)
            for lang, folder in [('zh', ''), ('en', 'en/')]:
                expect(page.locator(f'#plain a[href="assets/pass-{lang}.png?v={ARC_RELEASE}"]')).to_be_visible()
                expect(page.locator(f'#plain a[href="{GAME_ROOT}{folder}models.html"]')).to_be_visible()
            expect(page.locator('#choose')).to_be_hidden()
        else:
            expect(page.locator('#plain')).to_be_hidden()
            expect(page.locator('#choose')).to_be_visible()
            expect(page.locator('#name')).to_have_text('异时来电')
            layer = page.locator('.boot-screen')
            replay = page.locator('#replay')
            expect(page.locator('#intro')).to_be_visible()
            if mode in ('back', 'blocked-storage'):
                expect(layer).to_have_count(0)
                expect(replay).to_be_visible()
                replay.click()
                expect(layer.locator('canvas')).to_be_visible()
                page.keyboard.press('Escape')
                expect(replay).to_be_visible()
                expect(layer).to_have_count(0)
            elif mode == 'graphics':
                expect(layer.locator('canvas')).to_be_visible()
                page.clock.fast_forward(9500)
                expect(layer).to_have_count(0)
                expect(page.locator('.screen')).to_be_visible()
                page.reload(wait_until='networkidle')
                expect(layer).to_have_count(0)
                expect(replay).to_be_visible()
                replay.click()
                expect(replay).to_be_hidden()
                expect(layer.locator('canvas')).to_be_visible()
                layer.locator('button').click()
                expect(layer).to_have_count(0)
                expect(replay).to_be_visible()
                page.evaluate("sessionStorage.clear()")
                page.goto(origin + '/?lang=en', wait_until='networkidle')
                expect(layer.locator('button')).to_contain_text('Skip')
                layer.locator('button').click()
                expect(layer).to_have_count(0)
                expect(page.locator('#choose')).to_be_visible()
            else:
                expect(page.locator('body')).to_have_class(re.compile(r'text-lobby'))
                expect(page.locator('.screen')).to_be_hidden()
                expect(page.locator('.boot-screen')).to_have_count(0)
                if mode == 'reduced':
                    assert '/boot.mjs' not in requests
                    if output:
                        page.screenshot(path=output/'text-lobby.png', full_page=True)
                page.locator('#pass').click()
                expect(page.locator('#how')).to_contain_text('/文字')
                expect(page.locator('#how')).to_contain_text('/001')
        assert not errors, (mode, errors)
        page.close()
        print('PASS boot mode', mode)


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('fixture', type=Path, help='Local checkout of OTHERLINE gh-pages')
    parser.add_argument('--screenshots', type=Path)
    args = parser.parse_args()
    handler = partial(Quiet, directory=str(SITE))
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server, sync_playwright() as pw:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'), headless=True,
                                     args=['--disable-background-networking'])
        try:
            page = browser.new_page(viewport={'width': 390, 'height': 844},
                                    accept_downloads=True, service_workers='block')
            origin = f'http://127.0.0.1:{server.server_port}'
            run(page, origin, args.fixture, args.screenshots)
            check_modes(browser, origin, args.screenshots)
        finally:
            browser.close()
            server.shutdown()


if __name__ == '__main__':
    main()
