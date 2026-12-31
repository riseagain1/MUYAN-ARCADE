import edition from './edition.mjs?v=0.4.9'
import {readVersion, compare, fetchText, lobbyOffer, confirmLobby, validateCatalog, gameCommand} from './core.mjs?v=0.4.9'

const $ = id => document.getElementById(id)
const params = new URLSearchParams(location.search)
// Old links may carry a game selection. Only the current catalog can open.
if (params.has('game')) {
  params.delete('game')
  const here = new URL(location.href)
  here.search = params.toString()
  history.replaceState(null, '', here)
}
const en = params.get('lang')==='en'
const lang = en ? 'en' : 'zh'
const tr = (zh,eng) => en ? eng : zh
const set = (id,value) => { $(id).textContent=value }
const visible = (id,on) => { $(id).hidden=!on }
const games = validateCatalog(edition.games)
let offered = null
document.documentElement.lang=tr('zh-Hans','en')
if(en){
  document.title='MUYAN Arcade · Your AI is the console.'
  const dot=document.createElement('span')
  dot.textContent='.'
  $('slogan').replaceChildren('Your AI is\nthe console',dot)
}
const labels={
  privacy:['匿名统计大厅访问、下载点击、手动检查更新和游戏资源请求次数。统计不记录聊天、存档、IP 或玩家标识。网页尊重 DNT 和 GPC。','Anonymous counts cover lobby visits, download clicks, manual update checks and game resource requests. No chats, saves, IP addresses or player IDs in the counts. This page respects DNT and GPC.'],
  lang:['EN','中文'], help:['玩法','Help'],
  chooseLabel:['获取启动卡原图','Get launcher PNG'], question:['在 AI 对话里玩','Play in your AI chat'],
  intro:['播放竖屏开机动画 · 9 秒','Watch the portrait intro · 9s'], replayLabel:['重播动画','Replay intro'],
  record:['有存档？在新对话里单独发私人存档原图续玩。','Have a save? Send just the original private PNG in a new chat.'],
  saves:['存档管理 ↗','Manage saves ↗'], check:['检查更新','Check for updates'], notes:['版本记录','Release notes'],
  getPass:['保存启动卡原图 · PNG','Download launcher PNG'], upgrade:['确认升级','Confirm upgrade'],
  send:['把启动卡原图发到一个能联网的新对话。','Send the original PNG in a new AI chat with web access.'],
  recovery:['只看到图片说明？请 AI 读取 PNG 的 MA_LOBBY 或解码二维码。用 /文字 重显菜单。','Only seeing an image description? Ask your AI to read the PNG’s MA_LOBBY field or decode the QR. Use /text to show the menu again.']
}
for(const [id,values] of Object.entries(labels)) set(id,tr(...values))
const modelLink=$('models-'+lang)
$('models').href=modelLink.href
set('models',modelLink.textContent)
$('modelTip').replaceChildren(...Array.from($('tip-'+lang).childNodes, node=>node.cloneNode(true)))
set('version','v'+edition.publicVersion.replace(/\.0$/, ''))
$('home').href=tr('./','?lang=en')
$('lang').lang=tr('en','zh')
$('passLang').lang=$('lang').lang
$('passLang').href=tr('?lang=en#pass','./#pass')
set('passLang',$('lang').textContent)
$('lang').onclick=()=>location.assign('?lang='+tr('en','zh'))
$('intro').href=tr('inline/','inline/?lang=en')
for (const id of ['addArcade','passSetup']) {
  $(id).href=tr('https://muyanlabs.com/play/arcade/','https://muyanlabs.com/en/play/arcade/')
  set(id,tr('添加 MUYAN Arcade ↗','Add MUYAN Arcade ↗'))
}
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
    $('passImage').alt=tr('MUYAN Arcade 中文启动卡原图','MUYAN Arcade English launcher PNG')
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
  ['01   Start the arcade','Download the launcher PNG. Send the original in a new AI chat that can read QR codes and access the web. If the text lobby does not appear, ask your AI to use a tool to read the PNG’s MA_LOBBY field or decode the QR. Use /text to show the menu again or /models for tips.'],
  ['02   Choose a game',`Send ${command} on its own, including both zeros. The launcher loads the latest game automatically. If loading fails, stay in the lobby and retry ${command} when the chat can get online.`],
  ['03   Stay in the same chat','Reply normally. Send /Arcade on its own to pause, then /return to resume. The website does not read your chat or hold your progress.'],
  ['04   Resume in a new chat',$('save-en')],
  ['05   Open a friend’s story card',$('mail-en')],
  ['06   Why do my other selves change?','You share a past. Once your paths diverge, each self knows only what they experience or what you pass on. Those experiences can change their judgment and how they speak. Try /recap 2 to see what shaped contact 2’s choices.'],
  ['07   Calls and connection settings',$('calls-en')],
  ['08   Update the lobby or the game','Send /check-update to check Arcade in the lobby or OTHERLINE during play. Verify the name and version, then send /confirm-upgrade. Check again after switching. Older cards accept /arcade-check and /arcade-upgrade for the lobby and /check and /upgrade for the game. Updating the lobby keeps your progress and leaves the original PNG unchanged. The Arcade 08 pass from Muyan Labs reads the online lobby in each new chat.'],
  ['09   Reminders in this chat','The lobby checks when you first select a game and on later lobby input after 72 hours, or 50 player messages when time is unreliable. Reply “Update lobby now”, “Later” for 3 days or “Skip this version”. Ignore the offer for at most one repeat after 7 days. Say “Turn off lobby update reminders” or “Resume lobby update reminders”. No background notifications.'],
  ['10   Open in a new chat','Send /addarcade from the first lobby. Pick 1 Quick launch or 2 Quick launch + smart suggestions, then confirm. With a compatible AI, say “Open MUYAN Arcade” in a new online chat. You can turn them off or remove Arcade. Keep your private save for progress.']
] : [
  ['01　开机','保存启动卡原图，把原图发到能联网、读二维码的新对话。只看到图片说明时，请 AI 用工具读取 PNG 的 MA_LOBBY 字段或解码二维码。发 /文字 重显文字大厅，发 /配置 查看模型建议。'],
  ['02　选游戏',`单独发 ${command}，保留前面的零。启动器会自动加载最新版。加载失败时，先留在大厅，联网后重发 ${command}。`],
  ['03　在同一对话里玩','像平常一样回复。单独发 /Arcade 暂停，发 /继续游戏 返回原局。网页读不到你的对话，也不保存游戏进度。'],
  ['04　换个对话继续玩',$('save-zh')],
  ['05　收到朋友的分享卡',$('mail-zh')],
  ['06　为什么另一个我会变？','你们有共同的过去。分岔后，每个自己只知道亲身经历和收到的传话。各自的经历会慢慢改变他们的判断和说话方式。发 /回顾 2，看看哪些事影响了 2 号联系人的选择。'],
  ['07　来电与连接设置',$('calls-zh')],
  ['08　更新 Arcade 或游戏','发 /检查更新，在大厅查 Arcade，游戏里查《异时来电》。核对名称和版本后单发 /确认升级。返回大厅或继续游戏后请重查。旧卡如不识别新指令，请用 /检查大厅更新 和 /升级大厅。升级 Arcade 保留游戏进度，不会改变已保存的图片。Muyan Labs 的 Arcade 08 卡在新对话中联网读取当前大厅。'],
  ['09　同一对话里的提醒','首次选游戏时大厅尝试查新。满 72 小时后再操作大厅才会重查，时间不可靠时按 50 条玩家消息估算。看到提示可回「现在更新 Arcade」「稍后」或「跳过本版」。稍后等 3 天，忽略则 7 天后最多再提一次。可以说「关闭 Arcade 更新提醒」或「恢复 Arcade 更新提醒」。离开后不会后台推送。'],
  ['10　新对话里直接打开','首次打开 Arcade 即可发 /添加Arcade。选 1 快捷启动或 2 快捷启动＋智能推荐，确认后请支持跨对话偏好的 AI 保存入口，下次在新的联网对话说「打开 Arcade」。随时可以关闭推荐或移除 Arcade。进度仍用私人存档。']
]
function lobby(g) {
  const t=g[lang]
  const command=gameCommand(g.number)
  set('tip',tr(`把启动卡原图发到能联网的新对话。看到 ${g.number} 后发 ${command}，自动加载最新版。`,`Send the launcher PNG in a new chat with web access. When you see ${g.number}, reply ${command} to load the latest game automatically.`))
  set('start',tr(`看到 ${g.number} 后发 ${command}，自动加载最新版。`,`When ${g.number} appears, send ${command} to load the latest game automatically.`))
  $('guide').replaceChildren()
  for (const [title,body] of help(command)) {
    const h=document.createElement('h3')
    h.textContent=title
    $('guide').append(h)
    if(typeof body==='string') {
      const p=document.createElement('p')
      p.textContent=body
      $('guide').append(p)
    } else {
      // The static and enhanced pages share the same localized help.
      for(const child of body.children) $('guide').append(child.cloneNode(true))
    }
  }
  visible('intro',g.id==='otherline')
  $('art').src=g.art
  $('art').alt=t.alt
  set('number','Nº '+g.number)
  set('name',t.name)
  set('latin',en?'':g.product)
  visible('latin',!en)
  set('caption',tr('Muyan Labs 出品','MUYAN LABS ORIGINAL'))
  set('pitch',t.pitch)
  $('saves').href=g.base+t.folder+'#pick'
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
syncPass()
// The lobby remains usable while the decorative animation loads.
const onUnavailable = () => {
  visible('replay',false)
  document.body.classList.add('text-lobby')
}
const motion=window.matchMedia?.('(prefers-reduced-motion: reduce)')
if(!motion || motion.matches) onUnavailable()
else import('./boot.mjs?v=0.4.9').then(({startBoot})=>{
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
async function check(manual=false) {
  busy(true)
  visible('notice',false)
  offered=null
  set('status',tr('正在检查 Arcade 版本…','Checking lobby version…'))
  try {
    const v=readVersion(await fetchText('version.txt'))
    const relation=compare(v,edition.version)
    if(relation>0) {
      if(manual) offered=await lobbyOffer(edition.version,v,lang)
      const change=lang==='zh'?'Arcade 有更新':'Arcade update available'
      set('noticeText',change+tr(manual?'。升级会刷新网页，AI 对话不受影响。':'。请点击「检查更新」核对版本。',
                                manual?'. This reloads the page and leaves AI chats alone.':'. Select “Check for updates” to verify.'))
      visible('notice',true)
      visible('upgrade',manual)
      set('status',tr('可升级到 v','Update available · v')+v)
    } else if(relation===0) set('status',tr('Arcade 已是最新版','Lobby is up to date'))
    else throw Error('Older server')
  } catch {
    set('status',tr('暂时无法核对 Arcade 版本，可继续使用当前版。','Could not verify the lobby. You can keep using this version.'))
  } finally {busy(false)}
}
$('check').onclick=()=>check(true)
$('upgrade').onclick=async()=>{
  if(!offered) return
  const pending=offered
  offered=null
  busy(true)
  try {
    set('noticeText',tr('正在核实新版 Arcade…','Verifying the new lobby…'))
    await confirmLobby(edition.version,pending,lang)
    const next=new URL(location.href)
    next.searchParams.set('release',pending.offered)
    location.replace(next.href)
  } catch {
    offered=null
    visible('upgrade',false)
    set('noticeText',tr('新版未通过核对，仍使用当前版本。请稍后重新检查。','Update not verified. Your current lobby is still available. Check again later.'))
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
