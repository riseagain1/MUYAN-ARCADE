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
    viewport = {'width': 740, 'height': 360} if mode == 'landscape' else {'width': 320, 'height': 560}
    page = browser.new_page(viewport=viewport,
                            java_script_enabled=mode != 'no-js',
                            reduced_motion='reduce' if mode == 'reduced' else 'no-preference')
    errors, requests = [], []
    page.on('pageerror', lambda error: errors.append(str(error)))

    def local(route):
        url = route.request.url
        target = urlsplit(url)
        if not url.startswith(origin + '/') or target.query not in ('', 'lang=en', 'v='+ARC_RELEASE):
            errors.append(url)
            return route.abort()
        requests.append(target.path)
        if target.path.endswith('.mp4') and mode == 'unavailable':
            return route.abort()
        route.continue_()

    page.route('**/*', local)
    page.add_init_script("""document.addEventListener('ended',e=>window.finished=e.target.currentTime,true)""")
    if mode == 'denied':
        page.add_init_script("""const play=HTMLMediaElement.prototype.play
          let first=true
          HTMLMediaElement.prototype.play=function(){
            if(!first) return play.call(this)
            first=false
            return Promise.reject(Error('blocked'))
          }""")
    if mode == 'background':
        page.add_init_script("Object.defineProperty(document,'hidden',{get(){return !window.foreground}})")
    if mode == 'no-frames':
        page.add_init_script("HTMLVideoElement.prototype.requestVideoFrameCallback=()=>0")
    if mode == 'unsupported':
        page.add_init_script("HTMLVideoElement.prototype.requestVideoFrameCallback=undefined")
    page.goto(origin + '/inline/' + ('?lang=en' if en else ''))
    button = page.locator('#skip')
    film = page.locator('#film')
    replay = page.locator('#replay')
    expect(page.locator('#lobby')).to_have_attribute('href', '../?' + ('lang=en&' if en else '') + 'from=intro')
    if mode == 'background':
        expect(button).to_be_hidden()
        assert not any(path.endswith('.mp4') for path in requests)
        page.evaluate("window.foreground=true; document.dispatchEvent(new Event('visibilitychange'))")
    if mode in ('complete', 'skip', 'stall', 'hide', 'change', 'landscape', 'background'):
        expect(button).to_be_visible(timeout=5000)
        skip_bounds = button.bounding_box()
        film_bounds = page.locator('video').bounding_box()
        assert (skip_bounds['y']+skip_bounds['height'] <= film_bounds['y'] or
                skip_bounds['x'] >= film_bounds['x']+film_bounds['width']), (skip_bounds,film_bounds)
        assert page.locator('video').evaluate('(v)=>v.muted && !v.controls && v.videoWidth>0 && !v.paused')
        if mode == 'complete':
            expect(film).to_be_hidden(timeout=11000)
            assert page.evaluate('window.finished >= 8.9'), 'Film did not play to completion'
        elif mode in ('skip', 'landscape', 'background'):
            button.click()
        elif mode == 'stall':
            page.locator('video').evaluate("""v=>{
              Object.defineProperty(v,'readyState',{get(){return 2}})
              v.dispatchEvent(new Event('stalled'))
            }""")
        elif mode == 'change':
            page.emulate_media(reduced_motion='reduce')
        else:
            page.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
    expect(film).to_be_hidden(timeout=5200)
    expect(page.locator('header')).to_contain_text('v' + ARC_RELEASE)
    expect(page.locator('.number')).to_have_text('001')
    expect(page.locator('#game')).to_contain_text('OTHERLINE' if en else '异时来电')
    expect(page.locator('kbd')).to_have_text('/001')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    movies = {path for path in requests if path.endswith('.mp4')}
    assert movies <= {'/assets/boot-v1.mp4'}, requests
    if mode in ('reduced', 'unsupported', 'no-js'):
        assert not movies, requests
    elif mode != 'denied':  # Permission denial can precede the media request.
        assert movies, requests
    if mode in ('reduced', 'unsupported', 'no-js', 'denied', 'no-frames', 'unavailable'):
        expect(film).not_to_have_class('playing')
    if mode in ('unsupported','no-js'):
        expect(replay).to_be_hidden()
    else:
        expect(replay).to_be_enabled()
    if mode in ('skip','denied','reduced','complete'):
        replay.click()
        expect(button).to_be_visible(timeout=5000)
        page.keyboard.press('Escape')
        expect(film).to_be_hidden()
        expect(replay).to_be_enabled()
        expect(page.locator('kbd')).to_have_text('/001')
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
            for mode in ('complete', 'skip', 'landscape', 'background', 'stall', 'hide', 'change', 'unavailable',
                         'reduced', 'unsupported', 'denied', 'no-frames', 'no-js'):
                run(browser, f'http://127.0.0.1:{server.server_port}', mode)
        finally:
            browser.close()
            server.shutdown()
