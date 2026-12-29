'use strict'
const $=id=>document.getElementById(id)
const film=$('film'), skip=$('skip'), replay=$('replay')
const video=film.querySelector('video')
const menu=document.querySelector('main')
const en=new URLSearchParams(location.search).get('lang')==='en'
const tr=(zh,eng)=>en?eng:zh
if(en) {
  document.documentElement.lang='en'
  $('game').textContent='OTHERLINE'
  $('pitch').textContent='You just got a text from yourself a year from now. What will you say?'
  $('send').textContent='Back in your chat, send'
  $('lobby').textContent='Back to Arcade'
  $('lobby').href='../?lang=en&from=intro'
  replay.textContent='Play intro'
  skip.textContent='Skip ›'
}
const motion=window.matchMedia?.('(prefers-reduced-motion: reduce)')
const canPlay=Boolean(video.requestVideoFrameCallback && video.canPlayType('video/mp4'))
let busy=false
// The menu stays visible throughout buffering. Only a verified frame can cover it.
async function start(manual=false) {
  if(busy || !canPlay || document.hidden || (!manual && (!motion || motion.matches)) ||
     getComputedStyle(film).position!=='fixed') return
  busy=true
  replay.disabled=true
  $('status').textContent=manual?tr('正在载入原片…','Loading the film…'):''
  const listeners=[]
  const listen=(target,name,fn)=>{
    if(!target?.addEventListener) return
    target.addEventListener(name,fn)
    listeners.push(()=>target.removeEventListener(name,fn))
  }
  let done=false, showing=false, watchdog, deadline, callback
  function stop(failed=false) {
    if(done) return
    done=true
    for(const remove of listeners) remove()
    clearTimeout(watchdog)
    clearTimeout(deadline)
    if(callback!==undefined) video.cancelVideoFrameCallback?.(callback)
    const focusReplay=manual || document.activeElement===skip
    film.hidden=true
    film.classList.remove('playing')
    film.setAttribute('aria-hidden','true')
    skip.hidden=true
    menu.inert=false
    video.pause()
    video.removeAttribute('src')
    video.load()
    $('status').textContent=manual && failed
      ? tr('暂时无法播放，仍可回原对话发 /001。','Playback unavailable. You can still send /001 in your chat.')
      : ''
    busy=false
    replay.disabled=false
    if(focusReplay && !document.hidden) replay.focus({preventScroll:true})
  }
  const fail=()=>stop(true)
  const exit=()=>stop()
  function frame() {
    if(done) return
    if(document.hidden || (!manual && motion?.matches)) return exit()
    if(video.paused || video.ended || video.videoWidth!==1080 || video.videoHeight!==1920 ||
       !Number.isFinite(video.duration) || Math.abs(video.duration-9)>.1) return fail()
    clearTimeout(watchdog)
    watchdog=setTimeout(fail,1200)
    if(!showing) {
      showing=true
      deadline=setTimeout(fail,10000)
      film.classList.add('playing')
      film.removeAttribute('aria-hidden')
      skip.hidden=false
      menu.inert=true
      replay.textContent=tr('重播开机动画','Replay intro')
      if(manual) skip.focus({preventScroll:true})
    }
    callback=video.requestVideoFrameCallback(frame)
  }
  try {
    listen(video,'error',fail)
    listen(video,'ended',exit)
    listen(video,'stalled',()=>{if(showing && video.readyState<3) fail()})
    listen(video,'pause',()=>{if(!video.ended) fail()})
    listen(document,'visibilitychange',exit)
    listen(window,'pagehide',exit)
    listen(motion,'change',exit)
    listen(skip,'click',exit)
    listen(document,'keydown',event=>{if(event.key==='Escape') exit()})
    // Slow networks may need more time for the first frame than later ones.
    watchdog=setTimeout(fail,4500)
    film.hidden=false
    video.muted=true
    video.playsInline=true
    video.src='../assets/boot-v1.mp4'
    callback=video.requestVideoFrameCallback(frame)
    await video.play()
  } catch { fail() }
}
if(canPlay) {
  replay.hidden=false
  replay.addEventListener('click',()=>start(true))
  // Deferred webviews and background tabs may start out hidden.
  if(document.hidden) document.addEventListener('visibilitychange',()=>start(),{once:true})
  else start()
}
