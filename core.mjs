// Small, data-only release protocol shared by the browser and tests.
export const locales = ['zh', 'en']
const base = 'https://riseagain1.github.io/'
const maxBytes = 256 * 1024
const semver = /^(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})$/
const gameVersion = /^(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})$/
export function requireThat(ok, message='Invalid release') {
  if (!ok) throw new Error(message)
}
export function readVersion(body, product='MUYAN ARCADE') {
  const prefix = product + ' '
  const text = body.trim()
  const number = text.slice(prefix.length)
  requireThat(text.startsWith(prefix) && (product === 'MUYAN ARCADE' ? semver : gameVersion).test(number))
  return number
}
export function compare(a, b) {
  requireThat((semver.test(a) && semver.test(b)) || (gameVersion.test(a) && gameVersion.test(b)))
  const right = b.split('.').map(Number)
  const left = a.split('.').map(Number)
  for (let i=0; i<left.length; i++) if (left[i] !== right[i]) return Math.sign(left[i] - right[i])
  return 0
}
export async function sha256(input) {
  const bytes = typeof input === 'string' ? new TextEncoder().encode(input) : input
  const result = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(result), b => b.toString(16).padStart(2, '0')).join('')
}
export async function fetchText(url) {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), 12500)
  try {
    const r = await fetch(url, {signal:ctrl.signal, credentials:'omit', referrerPolicy:'no-referrer', redirect:'error', cache:'no-store'})
    requireThat(r.ok && Number(r.headers.get('content-length')) <= maxBytes)
    const bytes = await r.arrayBuffer()
    requireThat(bytes.byteLength <= maxBytes)
    return new TextDecoder('utf-8', {fatal:true}).decode(bytes)
  } finally { clearTimeout(timer) }
}
export function validateLauncher(text, lang, version) {
  const end = lang === 'zh' ? '【厅规完】' : '【LOBBY END】'
  const lines = text.split('\n')
  requireThat(locales.includes(lang) && semver.test(version))
  requireThat(lines[0] === '【Muyan Arcade ' + version + ' · ' + lang + '】' && lines.at(-1) === end)
  for(const marker of ['001','OTHERLINE','/1','version.txt','releases/',lang==='zh'?'/检查大厅更新':'/arcade-check', lang==='zh'?'/升级大厅':'/arcade-upgrade']) requireThat(text.includes(marker))
  return text
}
export function validateCatalog(games) {
  requireThat(Array.isArray(games) && games.length && games[0].id==='otherline' && games[0].number==='001')
  const unique = new Set()
  for (const [index,g] of games.entries()) {
    requireThat(/^[a-z0-9-]+$/.test(g.id) && !unique.has(g.id) && g.number === String(index+1).padStart(3,'0'))
    unique.add(g.id)
    requireThat(/^[A-Z0-9_-]+$/.test(g.product) && gameVersion.test(g.known))
    requireThat(/^assets\/[\w-]+\.(svg|png|webp)$/.test(g.art))
    requireThat(g.base.startsWith(base) && /^[a-zA-Z0-9_/-]+\/$/.test(g.base.slice(base.length)))
    for(const lang of locales) {
      const l = g[lang]
      requireThat(l && l.name && l.pitch && l.start && l.end && l.sections.length && /^[a-f0-9]{64}$/.test(l.sha256))
      requireThat(l.folder==='' || l.folder===lang+'/')
    }
  }
  return games
}
export async function readGame(game, lang, get=fetchText) {
  // Each new selection loads one immutable edition. No private data leaves the page.
  const t = game[lang], folder = game.base + t.folder
  const version = readVersion(await get(game.base+'version.txt'), game.product)
  const relation = compare(version, game.known)
  requireThat(relation >= 0)
  const url = folder+'v'+version+'.txt'
  const rules = await get(url)
  const lines = rules.split('\n')
  requireThat(lines[0]==='【'+t.start+version+'】' && lines.at(-1)===t.end && lines.indexOf(t.end)===lines.length-1)
  let cursor = 0
  for (const heading of t.sections) {
    cursor = lines.indexOf(heading, cursor+1)
    requireThat(cursor>0)
  }
  if (relation===0) requireThat(await sha256(rules)===t.sha256)
  else requireThat(rules===await get(folder+'latest.txt'))
  requireThat(readVersion(await get(game.base+'version.txt'), game.product)===version, 'Game changed during load')
  return {version, url, rules}
}
// The player already made a choice on the website. Omit the instruction
// to show the lobby first so an attached game and a pass never compete.
export function returnMenu(edition,lang) {
  const full=edition.prompts[lang]
  const offset=full.indexOf('**MUYAN ARCADE**')
  requireThat(offset>0)
  return full.slice(offset).replace(/\n【(?:厅规完|LOBBY END)】$/, '')
}
export function gameFile(edition, lang, game, rules) {
  const intro = lang==='zh'
    ? '我已在 Muyan Arcade 网页大厅选择 '+game.number+'。请直接按下方游戏全文开局，不重复选单。仅当我单发 /大厅 时暂停并显示大厅，/继续游戏 原地恢复。保留独立大厅更新指令。以下大厅说明只用于返回和更新。'
    : 'I already selected '+game.number+' in the web lobby. Start with the full game below. Use the lobby text only for updates and returning. Pause on /lobby and resume in place on /return. Do not repeat the selection.'
  const start = lang==='zh'?'【已选游戏 · 以下为完整正文，直接开局】':'【GAME SELECTED · START WITH THE FULL RULES BELOW】'
  return [intro, returnMenu(edition,lang), start, rules].join('\n\n')
}
export async function verifiedUpdate(current, offered, lang, get=fetchText) {
  requireThat(locales.includes(lang) && compare(offered,current)>0)
  const check = async () => requireThat(readVersion(await get('version.txt'))===offered, 'Changed offer')
  await check()
  const path = 'releases/'+offered+'/'
  const release = JSON.parse(await get(path+'manifest.json'))
  requireThat(release.version===offered && release.protocol===1)
  const prompt = validateLauncher(await get(path+lang+'.txt'), lang, offered)
  requireThat(await sha256(prompt)===release.prompts[lang])
  const fresh = JSON.parse(await get('manifest.json'))
  requireThat(fresh.version===offered && fresh.prompts[lang]===release.prompts[lang] && fresh.catalog===release.catalog)
  await check()
  return release
}
