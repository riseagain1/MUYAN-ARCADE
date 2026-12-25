import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {compare, readVersion, validateCatalog, validateLauncher, readGame, gameFile, verifiedUpdate, sha256} from '../core.mjs'
import edition from '../edition.mjs'

const file = name => fs.readFileSync(new URL('../'+name,import.meta.url),'utf8')
const game = edition.games[0]
const pub = JSON.parse(file('manifest.json'))
const {version} = edition
const old = '0.0.9'
test('version comparison is numeric and rejects paths, partial numbers and wrong products', () => {
  assert.equal(compare('0.10.0','0.9.9'),1)
  assert.equal(compare('0.9.9','0.10.0'),-1)
  assert.equal(compare('19.10','19.9'),1)
  for(const invalid of ['0.1','0.1.0/foo','0.1.0\nextra','0.1.0-beta','01.1.0','0.0.0.0'])
    assert.throws(()=>readVersion('MUYAN ARCADE '+invalid))
  assert.throws(()=>readVersion('OTHERLINE 19.4'))
  assert.throws(()=>readVersion('MUYAN ARCADE 0.1.0',game.product))
})
test('an empty catalog, duplicate game or redirected game URL cannot ship', () => {
  validateCatalog(edition.games)
  assert.throws(()=>validateCatalog([]))
  assert.throws(()=>validateCatalog([game,{...game,number:'002'}]))
  assert.throws(()=>validateCatalog([{...game, base:'https://example.org/'}]))
  assert.throws(()=>validateCatalog([{...game, base:game.base+'../../elsewhere/'}]))
})
test('the web shell and assets use the published cache key', () => {
  for(const path of ['index.html','app.mjs']) {
    const versions=Array.from(file(path).matchAll(/\.(?:mjs|css)\?v=([\d.]+)/g),m=>m[1])
    assert(versions.length>=2)
    for(const v of versions) assert.equal(v,version)
  }
})
for (const lang of ['zh','en']) {
 const l=game[lang], pass=edition.prompts[lang]
 const shelf=game.base+l.folder
 const versionLine=game.product+' '+game.known
 const sample=['【'+l.start+game.known+'】',...l.sections,l.end].join('\n')
 const mockGame = {...game,[lang]:{...l,sha256:await sha256(sample)}}
 test(lang+' pass and release agree, no bundled game or private appendix', async()=>{
  assert.equal(pass,validateLauncher(pass,lang,version))
  assert.equal(pass,file('releases/'+version+'/'+lang+'.txt'))
  assert.equal(pub.prompts[lang],await sha256(pass))
  assert(pass.includes('/1') && pass.includes(shelf+'latest.txt'))
  assert(!pass.includes('【'+l.start+game.known+'】'))
  assert(!pass.includes('【SAVE】') && !pass.includes('【私档】'))
  assert.throws(()=>validateLauncher(pass.slice(0,-4),lang,version))
 })
 test(lang+' selected game is byte-exact and does not re-run the menu',async()=>{
  const r=await readGame(mockGame, lang, async url=>url.endsWith('/version.txt')?versionLine:sample)
  assert.equal(r.rules,sample)
  const attached=gameFile(edition,lang,game,sample)
  assert(attached.endsWith(sample))
  assert(!attached.includes(pass.split('\n')[1]))
  assert(attached.includes(lang==='en'?'/return':'/继续游戏'))
 })
 test(lang+' wrong, truncated and altered editions never reach play',async()=>{
  for(const broken of [sample.slice(0,-8),sample+'\nAPPENDIX',sample.replace(l.sections[0],'broken'),sample.replace('\n','\nadded\n')]) {
   await assert.rejects(readGame(mockGame,lang,async url=>url.endsWith('/version.txt')?versionLine:broken))
  }
 })
 test(lang+' newer game alone works when both full editions agree, rejects version races',async()=>{
  const next='99.1', v=game.product+' '+next, f=sample.replace(game.known,next)
  const read=(p)=>p.endsWith('/version.txt')?v:f
  assert.equal((await readGame(mockGame,lang,read)).version,next)
  await assert.rejects(readGame(mockGame,lang,p=>p.endsWith('/latest.txt')?'altered':read(p)))
  let i=0
  await assert.rejects(readGame(mockGame,lang,p=>p.endsWith('/version.txt') && ++i>1?versionLine:read(p)))
 })
 test(lang+' confirmed earlier client gets this actual release and never requests game content',async()=>{
  const urls=[]
  const release=await verifiedUpdate(old,version,lang,p=>{urls.push(p);return file(p)})
  assert.deepEqual(release,pub)
  assert.equal(urls.filter(p=>p==='version.txt').length,2)
  assert(!urls.some(p=>p.includes('http')))
 })
 test(lang+' update fails closed if offer, published digest, language or snapshot changes',async()=>{
  let hits=0
  await assert.rejects(verifiedUpdate(version,version,lang,file))
  await assert.rejects(verifiedUpdate(version,old,lang,file))
  await assert.rejects(verifiedUpdate(old,version,lang,p=>p==='version.txt' && ++hits===2?'MUYAN ARCADE 1.0.0':file(p)))
  for(const changed of [pass.slice(0,-1),pass.replace('Your AI','Test AI'),edition.prompts[lang==='zh'?'en':'zh']])
    await assert.rejects(verifiedUpdate(old,version,lang,p=>p.endsWith('/'+lang+'.txt')?changed:file(p)))
  await assert.rejects(verifiedUpdate(old,version,lang,p=>p==='manifest.json'?'{}':file(p)))
 })
}
