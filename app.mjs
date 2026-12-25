import edition from './edition.mjs?v=0.2.9'
import {readVersion, compare, fetchText, verifiedUpdate, validateCatalog} from './core.mjs?v=0.2.9'

const $ = id => document.getElementById(id)
const params = new URLSearchParams(location.search)
const en = params.get('lang')==='en'
const lang = en ? 'en' : 'zh'
const tr = (zh,eng) => en ? eng : zh
const set = (id,value) => { $(id).textContent=value }
const visible = (id,on) => { $(id).hidden=!on }
const games = validateCatalog(edition.games)
let offered = ''
document.documentElement.lang=tr('zh-Hans','en')
const labels={
  lang:['EN','中文'], heading:['游戏大厅','Game lobby'], help:['玩法','Help'],
  chooseLabel:['获取游戏主票','Get game ticket'], question:['想在 AI 里逛游戏厅？','Want the lobby in your AI?'],
  tip:['把卡带原图和「开机」一起发给 AI。看到 001 后发 /1 进入游戏。','Send the pass with “Start” to your AI. When you see 001, reply /1 to play.'],
  intro:['播放竖屏开机动画 · 9 秒','Watch the portrait intro · 9s'], replayLabel:['重播动画','Replay intro'],
  pass:['获取启动卡 ↗','Get arcade pass ↗'], record:['已经有存档？把私人存档原图发给 AI 续玩。','Already playing? Send your private save image to resume.'],
  saves:['存档管理 ↗','Manage saves ↗'], check:['检查大厅更新','Check for updates'], notes:['版本记录','Release notes'],
  how:['把下载的 PNG 原文件和「开机」一起发到新对话。截屏或压缩可能丢失内附的动画。看到 001 后发 /1。发 /文字 找回菜单，发 /动画 点播原片。','Send the downloaded PNG file with “Start” in a new chat. Screenshots and compression can lose the film. Reply /1 when you see 001. Send /text for the menu or /intro for the film.'],
  getPass:['保存启动卡原图','Download pass image'], upgrade:['确认升级','Update lobby']
}
for(const [id,values] of Object.entries(labels)) set(id,tr(...values))
const letterLink=$('receive-'+lang)
$('receive').href=letterLink.href
set('receiveLabel',letterLink.textContent)
const modelLink=$('models-'+lang)
$('models').href=modelLink.href
set('models',modelLink.textContent)
$('modelTip').replaceChildren(...Array.from($('tip-'+lang).childNodes, node=>node.cloneNode(true)))
set('version','v'+edition.version)
$('lang').lang=tr('en','zh')
$('lang').onclick=()=>location.assign('?lang='+tr('en','zh'))
$('intro').href=tr('inline/','inline/?lang=en')
$('close').setAttribute('aria-label',tr('关闭','Close'))
$('close').onclick=()=>$('modal').close()
function openDialog(pass) {
  set('dialogTitle',pass?tr('Muyan Arcade 启动卡','Muyan Arcade pass'):tr('怎么玩','How to play'))
  visible('passes',pass)
  visible('guide',!pass)
  if(pass) {
    const img='assets/pass-'+lang+'.png?v='+edition.version
    $('ticket').src=img
    $('ticket').alt=tr('单码启动卡','Single-code lobby pass')
    $('getPass').href=img
    $('getPass').download='Muyan-Arcade-'+edition.version+'-'+lang+'.png'
  }
  $('modal').showModal()
  $('modal').scrollTop=0
}
$('pass').onclick=()=>openDialog(true)
$('help').onclick=()=>openDialog(false)
const help = en ? [
  ['01   Start the arcade','Send the pass with “Start” in a new chat. Use the original PNG. An AI that can extract, verify and attach video can return the film with the menu. If you see only the text lobby, send /intro to watch. Send /text to restore the menu or /models for optional setup tips.'],
  ['02   Choose a game','Type /1 in chat. If your AI cannot load the full game, select Get game ticket here and send the original ticket image in the same chat.'],
  ['03   Stay in the same chat','Reply normally. Send /lobby on its own to pause, then /return to resume. The website does not read your chat or hold your progress.'],
  ['04   Save privately','In OTHERLINE use /save for a private PNG. If that fails, use /export for a personal backup. Turn it into an image under Manage saves. Keep unencrypted saves private. Use /share for a public story.'],
  ['05   Open a letter','Send the original card, then “Open letter” if needed. The launcher opens the full game first and shows its station name. If loading fails, you get Lite. /1 reads, /5 starts fresh. /4 stays visible but requires the full game and MP4 tools. The game stays in Full even if the film is unavailable. /lobby pauses, /return resumes. If the code fails, use /letter in the lobby or ask your friend to resend the original image.'],
  ['06   Two separate updates','Use /arcade-check then /arcade-upgrade for the lobby. In OTHERLINE use /check then /upgrade for the game. If a check fails you can keep playing.']
] : [
  ['01　开机','把卡带原图和「开机」一起发到新对话。支持读取、核验和发送视频的 AI 可把原片和菜单一起发回。若只出现文字大厅，发 /动画 即可点播。发 /文字 可恢复菜单，想看模型建议可发 /配置。'],
  ['02　选游戏','在聊天框发 /1。若 AI 读不到完整版，回到本页点「获取游戏主票」，把主票原图发回原对话。'],
  ['03　在同一对话里玩','像平常一样回复。单独发 /大厅 暂停，发 /继续游戏 返回原局。网页读不到你的对话，也不保存游戏进度。'],
  ['04　把进度留给自己','在《异时来电》里发 /存档 保存私人 PNG。出不了图就发 /导出 备份进度，再到「存档管理」制卡。存档未加密，请勿转发。公开故事用 /分享。'],
  ['05　收到分享卡','发原图给 AI，必要时补发「拆信」。先加载完整版，首屏显示游戏正文里的电台名。加载失败才进轻量版。/1 读信，/5 开新局。/4 看短片始终显示，轻量版或缺少 MP4 工具时标注不可用。看不了短片时，已加载的完整版仍可用。/大厅 暂停，/继续游戏 返回。读不出图可在大厅发 /拆信，或请朋友重发原图。'],
  ['06　两套更新分开确认','发 /检查大厅更新 后用 /升级大厅 更新启动器。游戏内发 /检查更新 后用 /确认升级 更新游戏。检查失败也能继续玩。']
]
for (const [title,body] of help) {
  const h=document.createElement('h3'), p=document.createElement('p')
  h.textContent=title
  p.textContent=body
  $('guide').append(h,p)
}
function lobby(g) {
  const t=g[lang]
  const ticket=new URL('../',g.base)
  ticket.hash=en?'play-en':'play'
  $('choose').href=ticket.href
  $('art').src=g.art
  $('art').alt=t.alt
  set('number','Nº '+g.number)
  set('name',t.name)
  set('latin',en?'':g.product)
  visible('latin',!en)
  set('caption',tr('Muyan Labs 出品','MUYAN LABS ORIGINAL'))
  set('pitch',t.pitch)
  visible('receive',g.id==='otherline')
  $('saves').href=g.base+t.folder
  visible('more',games.length>1)
  for(const node of $('more').children) node.setAttribute('aria-pressed',String(node.dataset.game===g.id))
}
for (const g of games) {
  const b=document.createElement('button')
  b.textContent=g.number+'　'+g[lang].name
  b.dataset.game=g.id
  b.onclick=()=>lobby(g)
  $('more').append(b)
}
lobby(games[0])
document.body.classList.remove('no-app')
// The lobby remains usable while the decorative animation loads.
const onUnavailable = () => {
  visible('replay',false)
  document.body.classList.add('text-lobby')
}
const motion=window.matchMedia?.('(prefers-reduced-motion: reduce)')
if(!motion || motion.matches) onUnavailable()
else import('./boot.mjs?v=0.2.9').then(({startBoot})=>{
  const showReplay=()=>visible('replay',true)
  function play(manual) {
    visible('replay',false)
    startBoot({en,manual,onUnavailable,onDone:showReplay}).catch(onUnavailable)
  }
  $('replay').onclick=()=>play(true)
  // A return from the portrait film should never trigger a second intro.
  if(params.get('from')==='intro') showReplay()
  else if(document.hidden) {
    document.addEventListener('visibilitychange',()=>{if(!document.hidden) play(false)},{once:true})
  } else play(false)
}).catch(onUnavailable)
function busy(state) {
  $('check').disabled=state
  $('upgrade').disabled=state
}
async function check() {
  busy(true)
  visible('notice',false)
  offered=''
  set('status',tr('正在检查大厅版本…','Checking lobby version…'))
  try {
    const v=readVersion(await fetchText('version.txt'))
    const relation=compare(v,edition.version)
    if(relation>0) {
      offered=v
      set('noticeText',tr('大厅 v'+v+' 已发布。升级会刷新网页，AI 对话不受影响。','Lobby v'+v+' is available. This reloads the page and leaves AI chats alone.'))
      visible('notice',true)
      visible('upgrade',true)
      set('status',tr('可升级到 v','Update available · v')+v)
    } else if(relation===0) set('status',tr('大厅已是最新版','Lobby is up to date'))
    else throw Error('Older server')
  } catch {
    set('status',tr('暂时无法核对大厅版本，可继续使用当前版。','Could not verify the lobby. You can keep using this version.'))
  } finally {busy(false)}
}
$('check').onclick=check
$('upgrade').onclick=async()=>{
  if(!offered) return
  busy(true)
  try {
    set('noticeText',tr('正在核实新版大厅…','Verifying the new lobby…'))
    await verifiedUpdate(edition.version,offered,lang)
    const next=new URL(location.href)
    next.searchParams.set('release',offered)
    location.replace(next.href)
  } catch {
    offered=''
    visible('upgrade',false)
    set('noticeText',tr('新版未通过核对，仍使用当前大厅。请稍后重新检查。','Update not verified. Your current lobby is still available. Check again later.'))
    set('status',tr('未升级','No update installed'))
    busy(false)
  }
}
check()
