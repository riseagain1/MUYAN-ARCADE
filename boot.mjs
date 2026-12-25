// A decorative, local-only overlay. The real cabinet never waits for this film.
const seen = 'muyan.arcade.boot'
const clamp = x => Math.min(1,Math.max(0,x))
function ease(t, start, end) {
  const x = clamp((t-start)/(end-start))
  return x*x*(3-2*x)
}

function film(ctx, mark, word, art) {
  // Work in the same 2:1 frame as the cover, with a safe center for narrow screens.
  ctx.scale(2,2)
  const ink='#0b171f', orange='#ff6029', mint='#8ce4d4', cream='#fff2cf'
  function box(x,y,w,h,color) {
    ctx.fillStyle=color
    ctx.fillRect(x,y,w,h)
  }
  function glow(x,y,size,color) {
    const light=ctx.createRadialGradient(x,y,0,x,y,size)
    light.addColorStop(0,color)
    light.addColorStop(1,color.slice(0,7)+'00')
    box(x-size,y-size,size*2,size*2,light)
  }
  function text(s,y,size,color) {
    ctx.font='bold '+size+'px monospace'
    ctx.textAlign='center'
    ctx.fillStyle=color
    ctx.fillText(s,200,y)
  }
  function dock(t) {
    const a=ease(t,.32,.75), b=ease(t,1.13,1.91), c=ease(t,2.12,2.36)
    const color=t<2.33?orange:mint
    box(0,0,400,200,'#0e1a26')
    glow(147,0,222,'#48657593')
    for(let x=8;x<400;x+=12) for(let y=6;y<150;y+=12) box(x,y,1,1,'#8fbed52b')
    for(const x of [116,278]) {
      box(x-1,21,8,118,'#435460')
      box(x-1,20,8,118,ink)
      for(let i=0;i<14;i++) box(x+1,120-i*7,4,4,i<1+4*a+8*b+c?color:'#374550')
    }
    box(126,118,148,16,'#03070b')
    ctx.save()
    ctx.translate(132,Math.round(7+15*a+69*b+17*c))
    // Moulded cartridge with a bevel, vent fins, brass contacts and a printed label.
    ctx.beginPath()
    ctx.moveTo(2,0)
    ctx.lineTo(118,0)
    ctx.lineTo(136,18)
    ctx.lineTo(136,126)
    ctx.lineTo(0,126)
    ctx.lineTo(0,2)
    ctx.clip()
    box(0,0,136,126,'#858b83')
    box(0,0,134,120,'#e5e3d5')
    box(0,0,134,2,'#faf9ef')
    box(11,4,103,16,ink)
    ctx.drawImage(mark,15,7,12,9)
    ctx.drawImage(word,33,8,76,7.6)
    box(11,22,114,84,'#41505a')
    box(13,24,110,80,ink)
    ctx.drawImage(art,15,26,106,53)
    box(15,79,106,2,orange)
    ctx.fillStyle=cream
    ctx.textAlign='left'
    ctx.font='bold 11px monospace'
    ctx.fillText('OTHERLINE',20,96)
    ctx.fillStyle=mint
    ctx.fillText('001',95,96)
    for(let i=0;i<17;i++){
      box(3,25+i*4,5,2,i<9?orange:ink)
      box(128,25+i*4,4,2,ink)
      box(18+i*6,116,4,9,'#eba64b')
    }
    ctx.restore()
    box(0,129,400,71,'#223340')
    box(0,129,400,2,'#728795')
    box(0,132,400,3,ink)
    box(0,138,400,3,orange)
    box(0,141,400,3,'#ffaf34')
    box(0,144,400,3,'#219c91')
    box(123,156,154,33,'#415465')
    box(123,155,154,33,ink)
    glow(139,171,15,color+'55')
    box(136,168,6,6,color)
    text(t<2.33?'CARTRIDGE 001':'CONNECTED',175,11,cream)
    for(let i=0;i<4;i++) box(251+i*4,176-i*3,3,3+i*3,i<a+2*b+c?color:'#4a5865')
    for(const x of [45,295]) for(let i=0;i<9;i++) box(x+7*i,164,4,16,ink)
  }
  function title(t) {
    box(0,0,400,200,'#07111b')
    glow(200,87,170,'#214353ae')
    for(let i=0;i<94;i++) box(i*173%400,i*i*7%199,1,1,'#a2dee64d')
    const rise=ease(t,2.65,3.18)
    const width=ease(t,3.07,3.69)*216
    glow(200,68,72,'#ff52192e')
    ctx.drawImage(mark,160,68-30*rise,80,60*rise)
    ctx.save()
    ctx.beginPath()
    ctx.rect(200-width/2,109,width,28)
    ctx.clip()
    ctx.drawImage(word,92,112,216,21.6)
    ctx.restore()
    ctx.globalAlpha=ease(t,3.55,4)
    text('Your AI is the console.',157,10,mint)
    ctx.globalAlpha=1
  }
  function rain(t) {
    const open=ease(t,4.58,5.12)
    const y=100*(1-open)
    ctx.save()
    ctx.beginPath()
    ctx.rect(0,y,400,200*open)
    ctx.clip()
    ctx.drawImage(art,0,0,400,200)
    ctx.globalAlpha=1-ease(t,8,9)
    glow(238,47,68,'#ff923455')
    // Three speeds of rain. Ripples trail the drops on the foreground pavement.
    for(let i=0;i<135;i++) {
      const z=i%3, bottom=(i*137+t*(142+62*z))%214
      const x=(i*71+424-bottom*.09)%408
      for(let j=0;j<=z;j++) box(x-j*.38,bottom+j*3,.65,3,'#c7edfc72')
    }
    for(let i=0;i<17;i++) {
      const k=(i*.17+t*1.6)%1
      ctx.strokeStyle='rgba(172,219,239,'+(.55*(1-k))+')'
      ctx.lineWidth=.5
      ctx.beginPath()
      ctx.ellipse(i*47%400,164+i*13%36,1+k*9,.4+k*1.5,0,0,Math.PI*2)
      ctx.stroke()
    }
    ctx.restore()
    if(open<1) for(const edge of [y,200-y]) box(0,edge,400,1,mint)
  }
  return t => {
    if(t<2.64) dock(t)
    else if(t<5.12) title(t)
    if(t>4.58) rain(t)
    for(let y=0;y<200;y+=2) box(0,y,400,.5,'#0109181f')
  }
}

export async function startBoot({en=false,manual=false,onDone=()=>{},onUnavailable=()=>{}}={}) {
  const screen=document.querySelector('.screen')
  const art=document.getElementById('art')
  const [mark,word]=document.querySelectorAll('.brand img')
  const motion=window.matchMedia?.('(prefers-reduced-motion: reduce)')
  const skipBoot=()=>{
    if(document.hidden || document.querySelector('dialog[open]')) return true
    if(manual) return false
    // Never autoplay repeatedly if per-tab storage is blocked. Replay remains available.
    try { return Boolean(sessionStorage.getItem(seen)) } catch { return true }
  }
  const layer=document.createElement('div')
  let frame, timeout, done=false
  const stop=()=>{
    if(done) return
    done=true
    if(frame!==undefined) window.cancelAnimationFrame?.(frame)
    clearTimeout(timeout)
    document.removeEventListener('visibilitychange',stop)
    document.removeEventListener('click',stop,true)
    document.removeEventListener('keydown',escape)
    window.removeEventListener('pagehide',stop)
    motion?.removeEventListener?.('change',unavailable)
    const refocus=layer.contains(document.activeElement)
    layer.remove()
    onDone()
    if(refocus) document.getElementById('replay')?.focus({preventScroll:true})
  }
  const escape=event=>{if(event.key==='Escape') stop()}
  const unavailable=()=>{
    if(done) return
    stop()
    onUnavailable()
  }
  try {
    if(!screen || !art || !mark || !word || !window.requestAnimationFrame ||
       !motion || motion.matches) return unavailable()
    const canvas=document.createElement('canvas')
    canvas.width=800
    canvas.height=400
    canvas.setAttribute('aria-hidden','true')
    const ctx=canvas.getContext('2d')
    if(!ctx) return unavailable()
    if(skipBoot()) return stop()
    document.addEventListener('visibilitychange',stop)
    document.addEventListener('click',stop,true)
    document.addEventListener('keydown',escape)
    window.addEventListener('pagehide',stop)
    motion.addEventListener?.('change',unavailable)
    timeout=setTimeout(stop,4500)
    await Promise.all([mark,word,art].map(async img=>{
      if(img.complete && img.naturalWidth) return
      await img.decode()
    }))
    if(done) return
    if(motion.matches) return unavailable()
    if(skipBoot()) return stop()
    const draw=film(ctx,mark,word,art)
    draw(0)
    const skip=document.createElement('button')
    skip.type='button'
    skip.className='boot-skip'
    const label=document.createElement('span')
    label.textContent=en?'Skip ›':'跳过 ›'
    skip.append(label)
    layer.className='boot-screen'
    layer.append(canvas,skip)
    screen.append(layer)
    if(getComputedStyle(layer).position!=='absolute') return unavailable()
    if(manual) skip.focus({preventScroll:true})
    let start, last
    const tick=now=>{
      if(done || !layer.isConnected) return stop()
      if(start===undefined) {
        // Count a visit only after the first frame was queued for display.
        start=last=now
        try { sessionStorage.setItem(seen,'1') } catch { if(!manual) return stop() }
        clearTimeout(timeout)
        timeout=setTimeout(stop,9300)
      }
      if(now-start>=9000) return stop()
      try {
        if(now-last>=30) {
          last=now
          draw((now-start)/1000)
        }
        frame=requestAnimationFrame(tick)
      } catch { unavailable() }
    }
    frame=requestAnimationFrame(tick)
  } catch { unavailable() }
}
