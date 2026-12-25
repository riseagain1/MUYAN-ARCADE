import edition from './edition.mjs?v=0.2.8'
import {readVersion, compare, fetchText, readGame, gameFile, returnMenu, verifiedUpdate, validateCatalog} from './core.mjs?v=0.2.8'

const $ = id => document.getElementById(id)
const params = new URLSearchParams(location.search)
const en = params.get('lang')==='en'
const lang = en ? 'en' : 'zh'
const tr = (zh,eng) => en ? eng : zh
const set = (id,value) => { $(id).textContent=value }
const visible = (id,on) => { $(id).hidden=!on }
const chat = prompt => 'https://chatgpt.com/?q='+encodeURIComponent(prompt)
const games = validateCatalog(edition.games)
const text = edition.prompts[lang]
let game = games[0], offered = '', sequence = 0, objectURL
document.documentElement.lang=tr('zh-Hans','en')
const labels={
  lang:['EN','中文'], heading:['游戏大厅','Game lobby'], help:['玩法','Help'],
  chooseLabel:['进入游戏','Select game'], question:['想在 AI 里逛游戏厅？','Want the lobby in your AI?'],
  tip:['把卡带原图和「开机」一起发给 AI。看到 001 后发 /1 进入游戏。','Send the pass with “Start” to your AI. When you see 001, reply /1 to play.'],
  pass:['获取启动卡 ↗','Get arcade pass ↗'], record:['已经有存档？把私人存档原图或完整 TXT 发给 AI 续玩。','Already playing? Send your private save as the original image or full TXT to resume.'],
  saves:['存档管理 ↗','Manage saves ↗'], check:['检查大厅更新','Check for updates'], notes:['版本记录','Release notes'],
  how:['新对话里发原图和「开机」。只发图被当成海报时，补发「开机」。看到 001 后发 /1。读不了码时，AI 可照卡面显示菜单。没看到菜单就发 /文字，或用下方「复制大厅」。','Send the pass with “Start” in a new chat. If your AI describes the image, reply “Start”. Reply /1 when you see 001. If the QR fails, your AI can use the printed menu. No menu? Send /text or use Copy lobby below.'],
  getPass:['保存启动卡原图','Download pass'], copy:['复制大厅','Copy lobby'], text:['文字版','Text file'],
  back:['← 返回大厅','← Back to lobby'], download:['下载完整文件','Download full file'], gameChat:['用 ChatGPT 打开 ↗','Open ChatGPT ↗'],
  copyGame:['复制完整游戏','Copy full game'], retry:['重试','Retry'], upgrade:['确认升级','Update lobby'],
  instructions:['在 AI 里发 /大厅 暂停，发 /继续游戏 接回原局。ChatGPT 若读不到网页，请发完整文件。','In your AI send /lobby to pause or /return to resume. Send the full file if ChatGPT cannot read the link.'],
  copyTitle:['请选中并复制全文','Select and copy all text']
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
const words=tr('关闭','Close')
for(const [exit,id] of [['close','modal'],['closeText','manualCopy']]) {
  $(exit).setAttribute('aria-label',words)
  $(exit).onclick=()=>$(id).close()
}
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
    $('chat').href=chat(text)
    $('text').href='releases/'+edition.version+'/'+lang+'.txt'
    $('text').download='Muyan-Arcade-'+edition.version+'-'+lang+'.txt'
  }
  $('modal').showModal()
  $('modal').scrollTop=0
}
$('pass').onclick=()=>openDialog(true)
$('help').onclick=()=>openDialog(false)
const help = en ? [
  ['01   Start the arcade','Send the pass with “Start” in a new chat. The text lobby opens right away. Only a verified inline player can autoplay the official 9-second intro first. Send /text to restore the menu or /models for optional setup tips.'],
  ['02   Choose a game','Type /1 in chat. If your AI cannot load the full game, select it here and attach the complete download to the same chat.'],
  ['03   Stay in the same chat','Reply normally. Send /lobby on its own to pause, then /return to resume. The website does not read your chat or hold your progress.'],
  ['04   Save privately','In OTHERLINE use /save for a private PNG. If that fails, use /export for a TXT save. You can turn it into a card under Manage saves. Keep unencrypted saves private. Use /share for a public story.'],
  ['05   Open a letter','Send the original card, then “Open letter” if needed. The launcher opens the full game first and shows its station name. If loading fails, you get Lite. /1 reads, /5 starts fresh. /4 stays visible but requires the full game and MP4 tools. The game stays in Full even if the film is unavailable. /lobby pauses, /return resumes. If the code fails, use /letter in the lobby or ask for the full TXT.'],
  ['06   Two separate updates','Use /arcade-check then /arcade-upgrade for the lobby. In OTHERLINE use /check then /upgrade for the game. If a check fails you can keep playing.']
] : [
  ['01　开机','把卡带原图和「开机」一起发到新对话。默认直接显示文字大厅。只有确认能在对话里自动播放官方 9 秒短片时，才会先播片。发 /文字 可恢复菜单，想看模型建议可发 /配置。'],
  ['02　选游戏','在聊天框发 /1。若 AI 读不到完整版，回到本页选游戏，把下载的完整文件发回原对话。'],
  ['03　在同一对话里玩','像平常一样回复。单独发 /大厅 暂停，发 /继续游戏 返回原局。网页读不到你的对话，也不保存游戏进度。'],
  ['04　把进度留给自己','在《异时来电》里发 /存档 保存私人 PNG。出不了图就发 /导出 获取 TXT，再到「存档管理」制卡。存档未加密，请勿转发。公开故事用 /分享。'],
  ['05　收到分享卡','发原图给 AI，必要时补发「拆信」。先加载完整版，首屏显示游戏正文里的电台名。加载失败才进轻量版。/1 读信，/5 开新局。/4 看短片始终显示，轻量版或缺少 MP4 工具时标注不可用。看不了短片时，已加载的完整版仍可用。/大厅 暂停，/继续游戏 返回。读不出图可在大厅发 /拆信，或请朋友补发完整 TXT。'],
  ['06　两套更新分开确认','发 /检查大厅更新 后用 /升级大厅 更新启动器。游戏内发 /检查更新 后用 /确认升级 更新游戏。检查失败也能继续玩。']
]
for (const [title,body] of help) {
  const h=document.createElement('h3'), p=document.createElement('p')
  h.textContent=title
  p.textContent=body
  $('guide').append(h,p)
}
const timers=new Map()
async function copy(id,value) {
  try {
    await navigator.clipboard.writeText(value)
    clearTimeout(timers.get(id))
    set(id,tr('已复制 · 发给 AI 即可','Copied · Send to your AI'))
    timers.set(id,setTimeout(()=>set(id,tr(...labels[id])),2600))
  } catch {
    $('field').value=value
    $('manualCopy').showModal()
    $('field').select()
  }
}
$('copy').onclick=()=>copy('copy',text)
function clean() {
  if(objectURL) URL.revokeObjectURL(objectURL)
  objectURL=undefined
  $('download').removeAttribute('href')
  $('gameChat').removeAttribute('href')
  $('copyGame').onclick=null
  visible('success',false)
  visible('retry',false)
}
function lobby(g) {
  sequence++
  clean()
  game=g
  const t=g[lang]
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
  visible('browse',true)
  visible('selected',false)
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
async function choose() {
  const n=++sequence
  clean()
  visible('browse',false)
  visible('selected',true)
  set('caption',tr('正在接入','CONNECTING'))
  set('msg',tr('正在核对完整游戏文件…','Checking the full edition…'))
  try {
    const {rules,version,url}=await readGame(game,lang)
    if(n!==sequence) return
    const full=gameFile(edition,lang,game,rules)
    objectURL=URL.createObjectURL(new Blob([full],{type:'text/plain;charset=utf-8'}))
    $('download').href=objectURL
    $('download').download='Muyan-Arcade-'+game.product+'-'+version+'-'+lang+'.txt'
    $('copyGame').onclick=()=>copy('copyGame',full)
    const direct=tr('玩家已在网页大厅选定游戏。请完整读取 '+url+' 核实版本及独立末行后直接按全文开局，不重复选单。读不到请索取完整文件，禁止猜演。下方大厅仅用于返回和更新。','I selected this game in the web lobby. Load '+url+' completely and verify the version and final marker. Start the game immediately. If incomplete ask for the full file. Use the following lobby only for returning and updates.')
    $('gameChat').href=chat(direct+'\n\n'+returnMenu(edition,lang))
    set('caption',tr('游戏就绪','GAME READY')+'　/　v'+version)
    set('msg',tr('复制全文或下载文件，发到你的 AI 对话里即可开始。','Paste the full game or attach the file in your AI chat to begin.'))
    visible('success',true)
  } catch {
    if(n!==sequence) return
    set('caption',tr('连接中断','CONNECTION PAUSED'))
    set('msg',tr('没能核实完整游戏。请重试，或回到大厅获取启动卡。','Could not verify the full game. Retry or return to the lobby for an arcade pass.'))
    if(game.id==='otherline') {
      const backup=document.createElement('a')
      backup.href='https://github.com/riseagain1/otherline/blob/main/editions/'+lang+'/v'+game.known+'.txt'
      backup.target='_blank'
      backup.rel='noopener noreferrer'
      backup.textContent=tr('从 GitHub 复制新局全文','Copy a fresh game from GitHub')+' · v'+game.known+' ↗'
      $('msg').append(' ',backup)
    }
    visible('retry',true)
  }
}
$('choose').onclick=$('retry').onclick=choose
$('back').onclick=()=>{lobby(game);$('choose').focus()}
lobby(game)
document.body.classList.remove('no-app')
// Opening the lobby and choosing a game never depend on the animation.
const onUnavailable = () => document.body.classList.add('text-lobby')
if (!window.matchMedia || window.matchMedia('(prefers-reduced-motion: reduce)').matches) onUnavailable()
else import('./boot.mjs?v=0.2.8').then(({startBoot})=>startBoot({en,onUnavailable})).catch(onUnavailable)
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
