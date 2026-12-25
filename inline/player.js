'use strict'
const film = document.querySelector('#film')
const video = film.querySelector('video')
const skip = film.querySelector('button')
if (new URLSearchParams(location.search).get('lang') === 'en') {
  document.documentElement.lang = 'en'
  document.querySelector('#game').textContent = 'OTHERLINE'
  document.querySelector('#pitch').textContent = 'You just got a text from yourself a year from now. What will you say?'
  document.querySelector('#send').textContent = 'Send in chat'
  skip.textContent = 'Skip ›'
}

// The text lobby is already in the document. Never cover it for a play()
// promise, metadata, poster or an unverified stream.
async function start() {
  const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)')
  if (!motion || motion.matches || document.hidden || !video.requestVideoFrameCallback ||
      !video.canPlayType('video/mp4') || getComputedStyle(film).position !== 'fixed') return
  let done = false, watchdog, deadline
  function stop() {
    if (done) return
    done = true
    film.hidden = true
    clearTimeout(watchdog)
    clearTimeout(deadline)
    video.pause()
    video.removeAttribute('src')
    video.load()
  }
  function frame() {
    if (done) return
    if (motion.matches || document.hidden || video.paused || video.ended ||
        video.videoWidth * 16 !== video.videoHeight * 9 || Math.abs(video.duration - 9) > 0.1) return stop()
    clearTimeout(watchdog)
    watchdog = setTimeout(stop, 700)
    if (!deadline) {
      deadline = setTimeout(stop, 9500)
      film.classList.add('playing')
      film.removeAttribute('aria-hidden')
      skip.hidden = false
    }
    video.requestVideoFrameCallback(frame)
  }
  try {
    for (const event of ['error','ended','stalled']) video.addEventListener(event, stop)
    video.addEventListener('pause', () => { if (!video.ended) stop() })
    document.addEventListener('visibilitychange', stop, {once:true})
    window.addEventListener('pagehide', stop, {once:true})
    motion.addEventListener('change', stop, {once:true})
    skip.addEventListener('click', stop, {once:true})
    document.addEventListener('keydown', e => { if (e.key === 'Escape') stop() })
    watchdog = setTimeout(stop, 1600)
    film.hidden = false
    video.muted = true
    video.src = '../assets/boot-v1.mp4'
    video.requestVideoFrameCallback(frame)
    await video.play()
  } catch { stop() }
}
start()
