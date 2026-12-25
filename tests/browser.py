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
GAME_ROOT = 'https://riseagain1.github.io/otherline/update/'
GAME_RELEASE = json.loads((SITE / 'catalog.json').read_bytes())[0]['known']
ARCADE_VERSION = (SITE / 'version.txt').read_text(encoding='utf8').strip()
ARC_RELEASE = ARCADE_VERSION.split()[-1]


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
    game_mode = 'ok'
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
            if request.url.startswith(GAME_ROOT):
                if game_mode == 'offline':
                    return route.abort()
                if path == '/otherline/update/version.txt':
                    return text_response('OTHERLINE ' + GAME_RELEASE + '\n')
                if re.fullmatch(rf'/otherline/update/(en/)?(v{re.escape(GAME_RELEASE)}|latest)\.txt', path):
                    language = 'en' if '/en/' in path else 'zh'
                    if game_mode == 'wrong':
                        language = 'en' if language == 'zh' else 'zh'
                    body = copies[language]
                    if game_mode == 'truncated':
                        body = body[:300]
                    if game_mode == 'modified':
                        body = body.replace(b'OTHERLINE', b'OTHERL1NE')
                    return text_response(body)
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
        expect(ui('download')).not_to_be_visible()
        expect(ui('version')).to_contain_text(ARC_RELEASE)
        expect(ui('models')).to_be_visible()
        expect(ui('models')).to_contain_text('选哪个模型' if lang == 'zh' else 'Which model')
        folder = '' if lang == 'zh' else 'en/'
        expect(ui('models')).to_have_attribute('href', GAME_ROOT + folder + 'models.html')
        expect(ui('receive')).to_be_visible()
        expect(ui('receive')).to_contain_text('拆信' if lang == 'zh' else 'Open letter')
        expect(ui('receive')).to_have_attribute('href', GAME_ROOT + folder + '#receive')
        expect(ui('modelTip')).to_contain_text('GPT-6.2')
        expect(ui('modelTip')).to_contain_text('GPT-6 Luna')
        assert '/version.txt' in seen, 'No automatic arcade version check'
        assert not any(path.startswith('/otherline/') for path in seen), seen

    def launch(lang):
        assert not any(path.startswith('/otherline/') for path in seen), seen
        ui('choose').click()
        expect(ui('download')).to_be_visible()
        expect(ui('receive')).not_to_be_visible()
        assert any(path.startswith('/otherline/') and not path.endswith('/version.txt')
                   for path in seen), 'Game not requested on selection'
        widths('selected-' + lang)
        body = download('download')
        assert body.endswith(copies[lang]), 'Full game changed in transit'
        intro = body[:-len(copies[lang])].decode('utf8')
        assert ('/大厅' if lang == 'zh' else '/lobby') in intro
        ui('back').click()
        expect(ui('choose')).to_be_visible()
        expect(ui('download')).not_to_be_visible()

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
        expect(ui('guide')).to_contain_text('/拆信' if language == 'zh' else '/letter')
        expect(ui('guide')).to_contain_text('电台名' if language == 'zh' else 'station name')
        expect(ui('guide')).to_contain_text('已加载的完整版仍可用' if language == 'zh' else 'stays in Full')
        expect(ui('guide')).to_contain_text('/4 看短片' if language == 'zh' else '/4 stays visible')
        expect(ui('guide')).to_contain_text('/5')
        expect(ui('guide')).to_contain_text('/配置' if language == 'zh' else '/models')
        expect(ui('guide')).to_contain_text('文字大厅' if language == 'zh' else 'text lobby')
        page.keyboard.press('Escape')
        expect(ui('guide')).not_to_be_visible()
        ui('pass').click()
        expect(ui('getPass')).to_be_visible()
        expect(ui('how')).to_contain_text(recovery)
        expect(ui('how')).to_contain_text('/1')
        assert ui('ticket').get_attribute('src') == f'assets/pass-{language}.png?v={ARC_RELEASE}'
        assert ui('getPass').get_attribute('href') == ui('ticket').get_attribute('src')
        assert parse_qs(urlsplit(ui('chat').get_attribute('href')).query)['q'] == [(SITE/'launcher'/(language+'.txt')).read_text()]
        widths('pass-' + language)
        image = download('getPass')
        assert image == (SITE / 'assets' / f'pass-{language}.png').read_bytes()
        assert download('text') == (SITE / 'launcher' / f'{language}.txt').read_bytes()
        assert not any(path.endswith('.mp4') for path in seen), 'Chat intro fetched by web lobby'
        page.keyboard.press('Escape')
        expect(ui('getPass')).not_to_be_visible()
        launch(language)
    print('PASS lobby, language, layout, manual and automatic checks, passes and full game downloads')

    for game_mode in ('truncated', 'modified', 'wrong', 'offline'):
        lobby('zh')
        ui('choose').click()
        expect(ui('retry')).to_be_visible()
        expect(ui('download')).not_to_be_visible()
        if game_mode == 'offline':
            screenshot('offline')
        game_mode = 'ok'
        ui('retry').click()
        expect(ui('download')).to_be_visible()
        expect(ui('receive')).not_to_be_visible()
        assert download('download').endswith(copies['zh'])
    print('PASS incomplete, wrong-language and offline responses, recovery via retry')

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
    for mode in ('graphics', 'reduced', 'no-canvas', 'no-module', 'frame-failure', 'no-js'):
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
        page.goto(origin + '/', wait_until='networkidle')
        if mode == 'no-js':
            expect(page.locator('#plain')).to_be_visible()
            for lang, folder in [('zh', ''), ('en', 'en/')]:
                expect(page.locator(f'#plain a[href="launcher/{lang}.txt"]')).to_be_visible()
                for resource in ['models.html', 'latest.txt', '#receive']:
                    expect(page.locator(f'#plain a[href="{GAME_ROOT}{folder}{resource}"]')).to_be_visible()
            expect(page.locator('#choose')).to_be_hidden()
        else:
            expect(page.locator('#plain')).to_be_hidden()
            expect(page.locator('#choose')).to_be_visible()
            expect(page.locator('#name')).to_have_text('异时来电')
            if mode == 'graphics':
                layer = page.locator('.boot-screen')
                expect(layer.locator('canvas')).to_be_visible()
                page.clock.fast_forward(9500)
                expect(layer).to_have_count(0)
                expect(page.locator('.screen')).to_be_visible()
                page.reload(wait_until='networkidle')
                expect(layer).to_have_count(0)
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
                expect(page.locator('#how')).to_contain_text('/1')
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
