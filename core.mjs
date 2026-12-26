// Small, data-only release protocol shared by the browser and tests.
export const locales = ['zh', 'en']
const base = 'https://riseagain1.github.io/'
const audienceRoot = 'https://muyanlabs.com/works/muyan.the-audience/'
const audienceURL = g => audienceRoot + g.known + '.yan.json'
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
export function gameCommand(number) {
  requireThat(typeof number==='string' && /^[0-9]{3}$/.test(number) && number!=='000', 'Invalid game number')
  return '/'+number
}
export function validateLauncher(text, lang, version, games) {
  const end = lang === 'zh' ? '【厅规完】' : '【LOBBY END】'
  const lines = text.split('\n')
  requireThat(locales.includes(lang) && semver.test(version))
  requireThat(lines[0] === '【Muyan Arcade ' + version + ' · ' + lang + '】' && lines.at(-1) === end)
  for(const marker of ['version.txt','releases/',lang==='zh'?'/检查大厅更新':'/arcade-check', lang==='zh'?'/升级大厅':'/arcade-upgrade']) requireThat(text.includes(marker))
  // Reader choices below the divider are independent of visible game commands.
  const [intro,rules] = text.split('\n---\n')
  const menu = intro.split('**MUYAN ARCADE**')[1]
  requireThat(rules && menu?.includes('OTHERLINE'))
  const commands = menu.match(/\/[0-9]+/g) || []
  requireThat(commands.includes(gameCommand('001')) && new Set(commands).size===commands.length)
  for(const cmd of commands) requireThat(menu.includes('**'+gameCommand(cmd.slice(1))+'**'))
  if (games) {
    requireThat(commands.length===games.length, 'Menu and catalog differ')
    const entries=menu.split(/(?=^\*\*\d{3}　)/m).slice(1)
    requireThat(entries.length===games.length, 'Missing game heading')
    for(const g of games) {
      const cmd=gameCommand(g.number)
      const url=g.id==='the-audience' ? audienceURL(g) : g.base+g[lang].folder+'latest.txt'
      const route=rules.split('\n').find(line=>line.includes(url))
      const entry=entries.find(block=>block.startsWith('**'+g.number+'　'+g[lang].name))
      requireThat(entry?.includes('**'+cmd+'**') &&
        route?.includes(' '+cmd+' '), 'Update '+lang+' lobby for '+g.id)
    }
  }
  return text
}
export function validateCatalog(games) {
  requireThat(Array.isArray(games) && games.some(g=>g.id==='otherline' && g.number==='001'))
  const ids = new Set(), commands = new Set()
  for (const g of games) {
    const cmd = gameCommand(g.number)
    requireThat(/^[a-z0-9-]+$/.test(g.id) && !ids.has(g.id) && !commands.has(cmd))
    ids.add(g.id)
    commands.add(cmd)
    if (g.id==='the-audience') {
      requireThat(g.number==='002' && g.base===audienceRoot && g.product==='THE_AUDIENCE')
      requireThat(g.format==='muyan.yan/0.1' && g.workId==='muyan.the-audience' && semver.test(g.known))
      requireThat(g.art==='assets/audience.svg' && g.zh.sha256===g.en.sha256)
      for(const lang of locales){
        const l=g[lang]
        requireThat(l.name && l.pitch && l.alt && l.folder==='' && /^[a-f0-9]{64}$/.test(l.sha256))
      }
      continue
    }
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
  if (game.id==='the-audience') {
    requireThat(locales.includes(lang) && game.base===audienceRoot && semver.test(game.known))
    const url=audienceURL(game)
    const rules=await get(url)
    requireThat(await sha256(rules)===game[lang].sha256,'Wrong Audience file')
    const data=JSON.parse(rules)
    requireThat(data.id==='muyan.the-audience' && data.version===game.known && data.format==='muyan.yan/0.1')
    requireThat(data.entry.opening && data.entry.instructions.endsWith('上传资料。'))
    return {version:data.version, url, rules}
  }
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
