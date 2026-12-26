import edition from './edition.mjs?v=0.3.2'
import {readVersion, compare, fetchText, verifiedUpdate, validateCatalog, gameCommand} from './core.mjs?v=0.3.2'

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
  privacy:['匿名统计大厅访问、下载点击、手动检查更新和游戏资源请求次数。统计不记录聊天、存档、IP 或玩家标识。网页尊重 DNT 和 GPC。','Anonymous counts cover lobby visits, download clicks, manual update checks and game resource requests. No chats, saves, IP addresses or player IDs in the counts. This page respects DNT and GPC.'],
  lang:['EN','中文'], heading:['游戏大厅','Game lobby'], help:['玩法','Help'],
  chooseLabel:['获取启动卡原图','Get launcher PNG'], question:['在 AI 对话里玩','Play in your AI chat'],
  intro:['播放竖屏开机动画 · 9 秒','Watch the portrait intro · 9s'], replayLabel:['重播动画','Replay intro'],
  record:['有存档？在新对话里单独发私人存档原图续玩。','Have a save? Send just the original private PNG in a new chat.'],
  saves:['存档管理 ↗','Manage saves ↗'], check:['检查大厅更新','Check for updates'], notes:['版本记录','Release notes'],
  getPass:['保存启动卡原图 · PNG','Download launcher PNG'], upgrade:['确认升级','Update lobby'],
  send:['把启动卡原图发到一个能联网的新对话。','Send the original PNG in a new AI chat with web access.'],
  recovery:['没看到大厅？发 /文字 重显菜单。','No lobby? Send /text to show the menu.']
}
for(const [id,values] of Object.entries(labels)) set(id,tr(...values))
const modelLink=$('models-'+lang)
$('models').href=modelLink.href
set('models',modelLink.textContent)
$('modelTip').replaceChildren(...Array.from($('tip-'+lang).childNodes, node=>node.cloneNode(true)))
set('version','v'+edition.version)
$('home').href=tr('./','?lang=en')
$('lang').lang=tr('en','zh')
$('passLang').lang=$('lang').lang
$('passLang').href=tr('?lang=en#pass','./#pass')
set('passLang',$('lang').textContent)
let selected
const gameQuery=()=>selected?.number==='002'?'&game=002':''
$('lang').onclick=()=>location.assign('?lang='+tr('en','zh')+gameQuery())
$('intro').href=tr('inline/','inline/?lang=en')
$('close').setAttribute('aria-label',tr('关闭','Close'))
$('close').onclick=()=>$('modal').close()
$('modal').addEventListener('close',()=>{
  if(location.hash==='#pass') history.replaceState(null,'',location.pathname+location.search)
})
function openDialog(pass) {
  set('dialogTitle',pass?tr('中文启动卡','English launcher'):tr('怎么玩','How to play'))
  visible('passes',pass)
  visible('passLang',pass)
  visible('guide',!pass)
  if(pass) {
    const img='assets/pass-'+lang+'.png?v='+edition.version
    $('passImage').src=img
    $('passImage').alt=tr('Muyan Arcade 中文启动卡原图','Muyan Arcade English launcher PNG')
    $('getPass').href=img
    $('getPass').download='Muyan-Arcade-'+edition.version+'-'+lang+'.png'
  }
  if(!$('modal').open) $('modal').showModal()
  $('modal').scrollTop=0
}
function syncPass() {
  if(location.hash==='#pass') openDialog(true)
  else if($('modal').open && !$('passes').hidden) $('modal').close()
}
$('pass').onclick=()=>{
  history.replaceState(null,'','#pass')
  openDialog(true)
}
window.addEventListener('hashchange',syncPass)
$('help').onclick=()=>openDialog(false)
const help = command => en ? [
  ['01   Start the arcade','Download the launcher PNG. Send the original in a new AI chat that can read QR codes and access the web. Send /text to show the text lobby again or /models for tips.'],
  ['02   Choose a game',`Send ${command} on its own, including both zeros. The launcher loads the latest game automatically. If loading fails, stay in the lobby and retry ${command} when the chat can get online.`],
  ['03   Stay in the same chat','Reply normally. Send /lobby on its own to pause, then /return to resume. The website does not read your chat or hold your progress.'],
  ['04   Resume in a new chat',$('save-en')],
  ['05   Open a friend’s story card',$('mail-en')],
  ['06   Why do my other selves change?','You share a past. Once your paths diverge, each self knows only what they experience or what you pass on. Those experiences can change their judgment and how they speak. Try /recap 2 to see what shaped contact 2’s choices.'],
  ['07   What happens after a call?','On your first /hangup in OTHERLINE, choose how your other selves can reach you. Skip the choice or use /local for in-game messages only. /hangup ends this exchange and /lobby pauses play. Both keep existing bookings. Check /calls for status.'],
  ['08   Stay connected','In a ChatGPT text chat with scheduling, use /connect or /once to allow at most one surprise notification in seven days. A contact needs a reason to reach out. Permission never renews automatically. For a planned call, confirm the time and time zone with /book. Only one task can be active per game. Check for platform confirmation.'],
  ['09   Answer a call','Calls arrive as messages. Use the original chat when possible. Reply directly to a clear incoming message or use /answer. If a new chat opens, return to your game or send the latest private save PNG first. Loading a save never schedules a task.'],
  ['10   Disconnect','Use /disconnect to stop all outreach in this game and keep progress, or /disconnect 2 for contact 2 alone. /exit pauses outreach and ends play. Both try to cancel matching tasks. If cancellation is unconfirmed, check Scheduled in ChatGPT and cancel there. Use /reconnect or /reconnect 2 to resume. Notifications need fresh permission.'],
  ['11   Two separate updates','Use /arcade-check then /arcade-upgrade for the lobby. In OTHERLINE use /check then /upgrade for the game. If a check fails you can keep playing.']
] : [
  ['01　开机','保存启动卡原图，把原图发到能联网、读二维码的新对话。发 /文字 重显文字大厅，发 /配置 查看模型建议。'],
  ['02　选游戏',`单独发 ${command}，保留前面的零。启动器会自动加载最新版。加载失败时，先留在大厅，联网后重发 ${command}。`],
  ['03　在同一对话里玩','像平常一样回复。单独发 /大厅 暂停，发 /继续游戏 返回原局。网页读不到你的对话，也不保存游戏进度。'],
  ['04　换个对话继续玩',$('save-zh')],
  ['05　收到朋友的分享卡',$('mail-zh')],
  ['06　为什么另一个我会变？','你们有共同的过去。分岔后，每个自己只知道亲身经历和收到的传话。各自的经历会慢慢改变他们的判断和说话方式。发 /回顾 2，看看哪些事影响了 2 号联系人的选择。'],
  ['07　挂断后还会来电吗？','在《异时来电》里，第一次 /挂断 可选联系范围。默认 /仅局内，没选也只在游戏里留消息。/挂断 结束这次聊天，/大厅 只暂停，两者都保留已经约好的回电。用 /来电 查看状态。'],
  ['08　保持连接','在支持定时任务的 ChatGPT 文字对话里发 /保持连接 或 /允许一次。授权七天内最多一次意外通知。只有对方有事想告诉你时才会联系，不自动续期。约定回电另发 /约好 确认时间和时区。同一局同时只安排一个任务，平台确认后才算约好。'],
  ['09　怎样接听','来电是消息提示。优先在原对话接听，收到明确的来电可以直接回复，或发 /接听。如果通知打开新对话，回原局，或先发最新私人存档原图。读档不会自动创建任务。'],
  ['10　切断连接','发 /切断连接 停止本局主动联系，保留进度。只停一人发 /切断连接 2。发 /退出 会暂停联系并退出游戏。两种操作都会尝试取消对应的任务，若未确认，请在 ChatGPT 的 Scheduled（定时任务）里检查并取消。发 /重新连接 或 /重新连接 2 恢复后，通知需重新授权。'],
  ['11　两套更新分开确认','发 /检查大厅更新 后用 /升级大厅 更新启动器。游戏内发 /检查更新 后用 /确认升级 更新游戏。检查失败也能继续玩。']
]
function lobby(g) {
  selected=g
  const film=g.id==='the-audience'
  const t=g[lang]
  $('passLang').href=film ? tr('?lang=en&game=002#pass','?game=002#pass') : tr('?lang=en#pass','./#pass')
  $('more').setAttribute('aria-label', tr('选择游戏','Choose a game'))
  const command=gameCommand(g.number)
  set('tip',tr(`把启动卡原图发到能联网的新对话。看到 ${g.number} 后发 ${command}，自动加载最新版。`,`Send the launcher PNG in a new chat with web access. When you see ${g.number}, reply ${command} to load the latest game automatically.`))
  set('start',tr(`看到 ${g.number} 后发 ${command}，自动加载最新版。`,`When ${g.number} appears, send ${command} to load the latest game automatically.`))
  if (film) {
    set('tip',tr('把启动卡原图发给能联网的 AI，再发 /002。讲讲你刚才做了什么。','Send the launcher PNG to an AI with web access, then send /002. Tell the audience what you just did.'))
    set('start',tr('在大厅发 /002，银幕上的主角就是你。','Send /002 in the lobby. You’re on the big screen.'))
  }
  $('guide').replaceChildren()
  const sections=film?[
    help(command)[0],
    [tr('02　入场','02   Take your seat'),tr('单独发 /002，然后讲一件最近的小事。可以叫停，补一段他们没看见的戏。','Send /002 by itself and describe a recent moment. Pause the scene or add something they missed.')],
    [tr('03　切换游戏','03   Switch games'),tr('发 /大厅 暂停，/继续游戏 回到刚才的镜头。也可以发 /001 接电话，发 /002 接着放。进度只在当前对话里。','Use /lobby to pause and /return to resume. Send /001 to take the call or /002 to return to the film. Progress stays in this chat.')],
    [tr('04　打不开？','04   Trouble opening?'),tr('原卡只有 /001 时，先发 /检查大厅更新，再发 /升级大厅。载入不完整时请联网重试。','If the old pass shows only /001, send /arcade-check then /arcade-upgrade. Retry online if loading fails.')]
  ]:help(command)
  for (const [title,body] of sections) {
    const h=document.createElement('h3')
    h.textContent=title
    $('guide').append(h)
    if(typeof body==='string') {
      const p=document.createElement('p')
      p.textContent=body
      $('guide').append(p)
    } else {
      // The static and enhanced pages share the same recovery instructions.
      for(const child of body.children) $('guide').append(child.cloneNode(true))
    }
  }
  visible('intro',g.id==='otherline')
  $('art').src=g.art
  $('art').alt=t.alt
  set('number','Nº '+g.number)
  set('name',t.name)
  set('latin',en?'':g.product.replaceAll('_',' '))
  visible('latin',!en)
  set('caption',tr('Muyan Labs 出品','MUYAN LABS ORIGINAL'))
  set('pitch',t.pitch)
  if (film) {
    set('record',tr('两款游戏共用一张启动卡。换回 /001 接着玩《异时来电》。','One launcher for both games. Send /001 to return to OTHERLINE.'))
    set('saves',tr('看创作手记 ↗','Behind the game ↗'))
    $('saves').href='https://muyanlabs.com/'+(en?'en/':'')+'works/the-audience/#share'
  } else {
    for (const id of ['record','saves']) set(id,tr(...labels[id]))
    $('saves').href=g.base+t.folder+'#pick'
  }
  visible('more',games.length>1)
  for(const node of $('more').children) node.setAttribute('aria-pressed',String(node.dataset.game===g.id))
}
for (const g of games) {
  const b=document.createElement('button')
  b.textContent=g.number+'　'+g[lang].name
  b.dataset.game=g.id
  b.setAttribute('aria-controls','panel')
  b.onclick=()=>{
    lobby(g)
    const here=new URL(location.href)
    if(g.number==='001')here.searchParams.delete('game')
    else here.searchParams.set('game',g.number)
    history.replaceState(null,'',here)
  }
  $('more').append(b)
}
lobby(games.find(g=>g.number===params.get('game'))||games[0])
document.body.classList.remove('no-app')
syncPass()
// The lobby remains usable while the decorative animation loads.
const onUnavailable = () => {
  visible('replay',false)
  document.body.classList.add('text-lobby')
}
const motion=window.matchMedia?.('(prefers-reduced-motion: reduce)')
if(!motion || motion.matches) onUnavailable()
else import('./boot.mjs?v=0.3.2').then(({startBoot})=>{
  const showReplay=()=>visible('replay',true)
  function play(manual) {
    visible('replay',false)
    startBoot({en,manual,onUnavailable,onDone:showReplay}).catch(onUnavailable)
  }
  $('replay').onclick=()=>play(true)
  // A return from the portrait film should never trigger a second intro.
  if(params.get('from')==='intro' || location.hash==='#pass') showReplay()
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

// Fixed public paths only. Never await a counter to open, download or check for updates.
async function count(path) {
  try {
    if (navigator.globalPrivacyControl === true ||
        [navigator.doNotTrack, window.doNotTrack, navigator.msDoNotTrack].some(v => v === '1' || v === 'yes')) return
    await fetch('https://muyan-play.mrdoom.chatgpt.site/' + path + '/' + lang, {
      method:'GET', mode:'no-cors', credentials:'omit', referrerPolicy:'no-referrer',
      cache:'no-store', keepalive:true
    })
  } catch {
    // Offline or blocked requests have no effect on the lobby.
  }
}
$('getPass').addEventListener('click', event => { if (event.isTrusted) void count('web/pass') })
$('check').addEventListener('click', event => { if (event.isTrusted) void count('arcade/update') })
void count('web/arcade')
