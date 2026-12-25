"""Run with CHROMIUM=/usr/bin/chromium python tests/inline.py on an H.264-capable browser."""
import os
import threading
from functools import partial
from http.server import ThreadingHTTPServer
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright
from browser import ARC_RELEASE, Quiet, SITE


def run(browser, origin, mode):
    en = mode in ('complete', 'skip', 'denied')
    page = browser.new_page(viewport={'width': 320, 'height': 560},
                            java_script_enabled=mode != 'no-js',
                            reduced_motion='reduce' if mode == 'reduced' else 'no-preference')
    errors, requests = [], []
    page.on('pageerror', lambda error: errors.append(str(error)))

    def local(route):
        url = route.request.url
        target = urlsplit(url)
        if not url.startswith(origin + '/') or (target.query and target.query != 'lang=en'):
            errors.append(url)
            return route.abort()
        requests.append(target.path)
        if target.path.endswith('.mp4') and mode == 'unavailable':
            return route.abort()
        route.continue_()

    page.route('**/*', local)
    page.add_init_script("""document.addEventListener('ended',e=>window.finished=e.target.currentTime,true)""")
    if mode == 'denied':
        page.add_init_script("HTMLMediaElement.prototype.play=()=>Promise.reject(Error('blocked'))")
    if mode == 'no-frames':
        page.add_init_script("HTMLVideoElement.prototype.requestVideoFrameCallback=()=>0")
    if mode == 'unsupported':
        page.add_init_script("HTMLVideoElement.prototype.requestVideoFrameCallback=undefined")
    page.goto(origin + '/inline/' + ('?lang=en' if en else ''))
    button = page.locator('button')
    film = page.locator('#film')
    if mode in ('complete', 'skip', 'stall', 'hide', 'change'):
        expect(button).to_be_visible(timeout=2600)
        assert page.locator('video').evaluate('(v)=>v.muted && !v.controls && v.videoWidth>0 && !v.paused')
        if mode == 'complete':
            expect(film).to_be_hidden(timeout=11000)
            assert page.evaluate('window.finished >= 8.9'), 'Film did not play to completion'
        elif mode == 'skip':
            button.click()
        elif mode == 'stall':
            page.locator('video').dispatch_event('stalled')
        elif mode == 'change':
            page.emulate_media(reduced_motion='reduce')
        else:
            page.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
    expect(film).to_be_hidden(timeout=2300)
    expect(page.locator('header')).to_contain_text('v' + ARC_RELEASE)
    expect(page.locator('.number')).to_have_text('001')
    expect(page.locator('#game')).to_contain_text('OTHERLINE' if en else '异时来电')
    expect(page.locator('kbd')).to_have_text('/1')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    movies = {path for path in requests if path.endswith('.mp4')}
    assert movies <= {'/assets/boot-v1.mp4'}, requests
    if mode in ('reduced', 'unsupported', 'no-js'):
        assert not movies, requests
    elif mode != 'denied':  # Permission denial can precede the media request.
        assert movies, requests
    if mode in ('reduced', 'unsupported', 'no-js', 'denied', 'no-frames', 'unavailable'):
        expect(film).not_to_have_class('playing')
    assert not errors, errors
    page.close()
    print('PASS inline', mode, flush=True)


if __name__ == '__main__':
    handler = partial(Quiet, directory=str(SITE))
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server, sync_playwright() as pw:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'), headless=True,
                                     args=['--disable-background-networking'])
        try:
            for mode in ('complete', 'skip', 'stall', 'hide', 'change', 'unavailable',
                         'reduced', 'unsupported', 'denied', 'no-frames', 'no-js'):
                run(browser, f'http://127.0.0.1:{server.server_port}', mode)
        finally:
            browser.close()
            server.shutdown()
