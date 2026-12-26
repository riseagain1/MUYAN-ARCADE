import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {compare, readVersion, gameCommand, validateCatalog, validateLauncher, readGame, verifiedUpdate, sha256} from '../core.mjs'
import edition from '../edition.mjs'

const file = name => fs.readFileSync(new URL('../'+name,import.meta.url),'utf8')
const game = edition.games.find(g=>g.id==='otherline')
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
test('game numbers remain fixed across reordering and gaps in the catalog',()=>{
  const two={...game,id:'second',number:'002'}, seven={...game,id:'seventh',number:'007'}
  const reordered=validateCatalog([seven,game,two])
  assert.deepEqual(reordered.map(g=>gameCommand(g.number)),['/007','/001','/002'])
  assert.throws(()=>validateCatalog([game,{...two,number:'001'}]))
  for(const number of [1,'1','01','000','1000','/01','00a',' 01',null]) {
    assert.throws(()=>gameCommand(number))
    assert.throws(()=>validateCatalog([game,{...two,number}]))
  }
})
test('the web shell and assets use the published cache key', () => {
  for(const path of ['index.html','app.mjs']) {
    const versions=Array.from(file(path).matchAll(/\.(?:mjs|css)\?v=([\d.]+)/g),m=>m[1])
    assert(versions.length>=2)
    for(const v of versions) assert.equal(v,version)
  }
})
test('the manual letter shortcut is absent from print, website and player instructions',()=>{
  for(const name of ['tools/pass.py','tools/cartridge.svg','index.html','app.mjs','README.md'])
    assert.doesNotMatch(file(name),/\/(?:拆信|letter\b)/i,name)
  for(const name of ['index.html','app.mjs'])
    assert.doesNotMatch(file(name),/#receive|id="receive(?:-\w+)?"/i,name)
})
for (const lang of ['zh','en']) {
 const l=game[lang], pass=edition.prompts[lang]
 const shelf=game.base+l.folder
 const versionLine=game.product+' '+game.known
 const sample=['【'+l.start+game.known+'】',...l.sections,l.end].join('\n')
 const mockGame = {...game,[lang]:{...l,sha256:await sha256(sample)}}
 test(lang+' validates launch numbers separately from story choices',()=>{
  const validate=(s,games=edition.games)=>validateLauncher(s,lang,version,games)
  const [menu,rules]=pass.split('\n---\n')
  assert.deepEqual(menu.match(/\/\d+/g),['/001'])
  assert(rules.includes(lang==='zh'?'缺位或未收录只重显菜单':'short or unknown IDs just redraw'))
  const route=rules.split('\n').find(line=>line.includes(shelf+'latest.txt'))
  assert(route.includes(lang==='zh'?'无局单发 /001 取':'Idle lobby /001 loads'))
  assert.doesNotMatch(route,/\/(?:1\b|异时来电|otherline\s)/i)
  for(const invalid of ['/1','/01','/002','1','/001** **/001']) {
    const broken=pass.replace('**/001**','**'+invalid+'**')
    assert.throws(()=>validate(broken))
    assert.throws(()=>validateLauncher(broken,lang,version))
  }
  assert.throws(()=>validate(pass.replace(route,route.replace('/001','/1'))))
  const extra={...game,id:'seventh',number:'007',base:'https://riseagain1.github.io/seventh/update/',
    [lang]:{...l,name:'Seven'}}
  const secondRoute=route.replace('/001','/007').replace(game.base,extra.base)
  const expanded=menu+'\n**007　Seven**\n**/007**\n---\n'+rules.replace(route,route+'\n'+secondRoute)
  assert.equal(validate(expanded,[extra,game]),expanded)
  assert.throws(()=>validate(expanded))
  const swapped=expanded.replace('**/001**','**/tmp**').replace('**/007**','**/001**').replace('**/tmp**','**/007**')
  assert.throws(()=>validate(swapped,[extra,game]))
  assert.throws(()=>validate(expanded.replace(secondRoute,secondRoute.replace('/007','/001')),[extra,game]))
 })
 test(lang+' model advice is optional and available from the local pass',()=>{
  const zh=lang==='zh', cmd=zh?'/配置':'/models'
  const [menu,commands]=pass.split('\n---\n')
  assert(menu.includes(cmd))
  assert(!menu.includes('GPT-6') && !menu.includes('models.html'))
  assert(menu.includes(zh?'到分隔线前停止':'Stop before ---'))
  const [rule,tip]=commands.split('\n').slice(-3,-1)
  assert(rule.includes(zh?'开机不展示':'never on boot'))
  for(const token of [cmd,zh?'不联网':'without browsing',zh?'不推进':'advancing']) assert(rule.includes(token),token)
  for(const token of ['GPT-6.2','High','GPT-6 Luna','Claude Sonnet 5.5',shelf+'models.html',shelf+'#share','PNG','JSON',zh?'/导出':'/export',zh?'确认才升级':'require confirmation']) assert(tip.includes(token),token)
  assert(file('index.html').includes('href="'+shelf+'models.html"'))
  assert(file('README.md').includes(shelf+'models.html'))
 })
 test(lang+' private save images bypass selection and stay separate from letters',()=>{
  const zh=lang==='zh'
  const [boot,rules]=pass.split('\n---\n')
  const [priority,menu]=boot.split('**MUYAN ARCADE**')
  assert(priority.includes(zh?'私档图优先':'Private save images take priority'))
  assert(priority.includes(zh?'续玩，跳过大厅':'Resume directly'))
  assert.doesNotMatch(menu,/私档|存档|save|JSON/i)
  const route=rules.split('\n')[0]
  const expected=zh
    ? ['私人读档器','只取同版规则','失败请补同版主票','JSON配同版主票','私档禁上传、禁开新局']
    : ['PRIVATE SAVE','same-version rules only','On failure ask for matching ticket','Pair JSON with same ticket','Never upload saves or start a new game on restore']
  for (const token of expected) assert(route.includes(token),token)
  assert.doesNotMatch(route,/\/001|latest\.txt|MA1:|#receive|https?:/i)
  for (const name of ['README.md','app.mjs','index.html']) {
    const text=file(name)
    for (const token of zh?['读档器','同版主票','完整 JSON 和同版主票原图放在同一条消息里','未加密']:['reader','matching ticket','JSON and matching ticket together','unencrypted'])
      assert(text.includes(token),name+' '+token)
  }
 })
 test(lang+' checks character rules in order and keeps recaps inside the game',async()=>{
  const zh=lang==='zh'
  const [choices,identity,calls]=zh?['分岔','人格演化','连接']:['CHOICES','IDENTITY','CONNECTIONS']
  const headings=[choices,identity,calls]
  const route=pass.split('\n').find(line=>line.includes(shelf+'latest.txt'))
  assert(route.includes(headings.join(zh?'、':', ')))
  assert(l.sections.join('\n').includes(headings.join('\n')))
  const recap=zh?'/回顾':'/recap'
  assert(!pass.includes(recap))
  for(const path of ['index.html','app.mjs','README.md']) assert(file(path).includes(recap+' 2'),path)
  // Matching copies of a newer edition still need the complete ordered headings.
  for(const replacement of [[choices,calls],[identity,choices,calls]]) {
   const broken=sample.replace(game.known,'99.1').replace(headings.join('\n'),replacement.join('\n'))
   await assert.rejects(readGame(mockGame,lang,p=>p.endsWith('/version.txt')?'OTHERLINE 99.1':broken))
  }
 })
 test(lang+' paused games can stop outreach and the launcher never schedules notifications',()=>{
  const zh=lang==='zh', [boot,commands]=pass.split('\n---\n')
  const stop=commands.split('\n').find(line=>line.includes(zh?'/切断连接':'/disconnect'))
  const required=zh
    ? ['即使暂停','/仅局内','/退出','本人明确停联要求','只撤对应任务','未核实请查Scheduled','大厅禁建任务']
    : ['Even paused','/local','/exit','direct stop requests','Cancel matching tasks only','Unsure? Check Scheduled','Never schedule here']
  for(const word of required) assert(stop?.includes(word),word)
  assert.doesNotMatch(boot,/\/(?:切断连接|disconnect|来电|calls|约好|book)\s/)
  assert.doesNotMatch(pass,/\/(?:保持连接|允许一次|约好|connect\b|once\b|book\b)/)
  const marker=zh?'连接':'CONNECTIONS'
  assert(l.sections.includes(marker))
  assert(commands.split('\n').find(line=>line.includes(shelf+'latest.txt')).includes(marker))
  const tokens=zh
    ? ['/挂断','/来电','/保持连接','/允许一次','/约好','/接听','/仅局内','/切断连接 2','/重新连接 2','/退出','七天','最多一次','不自动续期','取消','Scheduled']
    : ['/hangup','/calls','/connect','/once','/book','/answer','/local','/disconnect 2','/reconnect 2','/exit','seven days','at most one','never renews','cancel','Scheduled']
  for(const path of ['index.html','app.mjs','README.md']) {
   const help=file(path)
   for(const token of tokens) assert(help.includes(token),path+' '+token)
  }
 })
 test(lang+' letters open automatically, with a hidden manual recovery command',()=>{
  const zh=lang==='zh', cmd=zh?'/拆信':'/letter'
  const marker='【Muyan Arcade · 001 · '+(zh?'来信':'LETTER')+'】'
  const [menu,commands]=pass.split('\n---\n')
  assert.doesNotMatch(menu,/\/(?:拆信|letter\b)/i)
  assert(!menu.includes('MA1:') && !menu.includes('#receive'))
  const rule=commands.split('\n').find(line=>line.includes(marker))
  for(const token of ['MA1:','Base32','zlib','UTF-8',cmd,shelf+'#receive','/1','/5',zh?'跳过大厅':'straight to the reader']) assert(rule.includes(token),token)
  const resume=commands.split('\n').find(line=>line.includes(zh?'/继续游戏':'/return'))
  assert(resume.includes(zh?'/大厅':'/lobby') && resume.includes(zh?'读信':'letter'))
  assert(!/TXT|索全文|link full rules/.test(pass))
  assert(Buffer.byteLength(pass)<=2953)
 })
 test(lang+' checks full game before showing letters, keeps /4 visible and marks unavailable video',()=>{
  const zh=lang==='zh'
  const start=pass.split('\n')[1]
  assert(start.includes(zh?'新来信先拆':'For letters use reader first'))
  const route=pass.split('\n').find(line=>line.startsWith('MA1:'))
  const ordered=zh
    ? ['【来信】附录','拆信即用所附同版全文','缺或不全则取',shelf+'v'+game.known+'.txt','核全文版号','首屏须照抄游戏正文独立【来信台标】下一行才报完整版','禁编','失败才用轻量版','保留署名原稿','菜单必列','/1 读信','/5 按已载版开局','/4 看短片','选后仍列','轻量版或','MP4','暂不可用','禁降级或伪造']
    : ['【LETTER】 data','Use matching attached full rules now or fetch',shelf+'v'+game.known+'.txt','Verify as below','Full must quote the line under standalone 【READER ID】 from game rules alone','Never guess','Lite only on failure','Keep credit and story','straight to the reader','List /1 to /5','/4 Watch a short film','even after selection','Mark unavailable in Lite','MP4','Never fake or downgrade','/5 starts fresh in loaded edition']
  let last=-1
  for (const word of ordered) {
    const pos=route.indexOf(word,last+1)
    assert(pos>last,word)
    last=pos
  }
  const id=zh?'【来信台标】':'【READER ID】'
  assert(l.sections.includes(id))
  assert(!pass.split('\n').includes(id))
  assert(pass.includes(zh?'禁上传数据':'Never upload data'))
  assert(file('app.mjs').includes(zh?'/4 看短片':'/4 stays visible'))
 })
 test(lang+' pass and release agree, no bundled game or private appendix', async()=>{
  assert.equal(pass,validateLauncher(pass,lang,version))
  assert.equal(pass,file('releases/'+version+'/'+lang+'.txt'))
  assert.equal(pub.prompts[lang],await sha256(pass))
  assert(pass.includes(gameCommand(game.number)) && pass.includes(shelf+'latest.txt'))
  assert(!pass.includes('【'+l.start+game.known+'】'))
  assert(!pass.includes('【SAVE】') && !pass.includes('【私档】'))
  assert.throws(()=>validateLauncher(pass.slice(0,-4),lang,version))
 })
 test(lang+' selected game is byte-exact, player UI offers only images',async()=>{
  const r=await readGame(mockGame, lang, async url=>url.endsWith('/version.txt')?versionLine:sample)
  assert.equal(r.rules,sample)
  const player=file('app.mjs')+file('index.html')
  assert(!/gameFile|clipboard|chatgpt\.com\/\?q=|\.txt["'].*download|copy full|复制完整/i.test(player))
  assert(player.includes('https://riseagain1.github.io/otherline/#play'+(lang==='en'?'-en':'')))
 })
 test(lang+' wrong, truncated and altered editions never reach play',async()=>{
  for(const broken of [sample.slice(0,-8),sample+'\nAPPENDIX',sample.replace(l.sections[0],'broken'),sample.replace('\n','\nadded\n')]) {
   await assert.rejects(readGame(mockGame,lang,async url=>url.endsWith('/version.txt')?versionLine:broken))
  }
 })
 test(lang+' accepts 19.10 after 19.9 and rejects a stale 19.9 version without fetching',async()=>{
  const oldGame={...mockGame,known:'19.9'}
  const current={...mockGame,known:'19.10'}
  const full=sample.replace(game.known,current.known)
  const received=[]
  const loaded=await readGame(oldGame,lang,path=>{
    received.push(path)
    return path.endsWith('/version.txt')?'OTHERLINE 19.10':full
  })
  assert.equal(loaded.version,'19.10')
  assert(received.includes(shelf+'v19.10.txt'))
  assert(received.includes(shelf+'latest.txt'))
  const stale=[]
  await assert.rejects(readGame(current,lang,path=>{stale.push(path);return 'OTHERLINE 19.9'}))
  assert.deepEqual(stale,[game.base+'version.txt'])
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

for(const lang of ['zh','en']) {
  const zh=lang==='zh'
  const pass=edition.prompts[lang]
  const [startup,body]=pass.split('**MUYAN ARCADE**')
  const [menu,commands]=body.split('\n---\n')
  test(lang+' boot and return show a text menu before any network or file action',()=>{
    assert.equal(pass.split('**MUYAN ARCADE**').length,2)
    assert.equal(body.split('\n---\n').length,2)
    for(const token of [zh?'只回下列文字大厅':'only the text lobby',zh?'禁止联网':'No browsing',zh?'/文字':'/text',zh?'/大厅':'/lobby',zh?'/继续游戏':'/return'])
      assert(startup.includes(token),token)
    assert(!/https?:|www\.|!\[|<video|<iframe|<img|<script|sandbox:|data:|\.mp4/i.test(startup+menu))
    assert(!/MA_BOOT|boot-v1|\.mp4\b|Base64/.test(pass))
    const models=zh?'/配置':'/models'
    for(const token of ['001','**/001**',game[lang].name,game[lang].pitch,'v'+edition.version,models,zh?'/检查大厅更新':'/arcade-check']) assert(menu.includes(token),token)
    assert(menu.indexOf('/001')<menu.indexOf(models))
    assert(commands.includes(zh?'首次在大厅选 /001':'first lobby /001'))
    assert(commands.includes('https://raw.githubusercontent.com/riseagain1/otherline/gh-pages/update/'+game[lang].folder+'latest.txt'))
    const maker=file('tools/pass.py')
    assert(!/MA_BOOT|boot-v1\.mp4|\.add_text\(/.test(maker))
    const labels=maker.slice(maker.indexOf('def compose('),maker.indexOf('def verify('))
    assert(!/https?:\/\//.test(labels))
    assert(labels.includes(zh?'只回文字大厅':'Show only text'))
    assert(!/MA_BOOT|attach video|内附的动画|video can return the film/.test(file('app.mjs')+file('README.md')))
  })
  test(lang+' keeps the intro on the website and out of the chat launcher and pass',()=>{
    assert(!pass.includes('/inline/'))
    for(const source of [pass,file('tools/pass.py'),file('app.mjs'),file('index.html'),file('README.md')])
      assert.doesNotMatch(source,/\/(?:动画|intro\b)/i)
    assert(file('app.mjs').includes('startBoot('))
    assert(file('index.html').includes('href="inline/"'))
    assert(file('inline/index.html').includes('playsinline muted'))
    assert(file('inline/player.js').includes("video.src='../assets/boot-v1.mp4'"))
    assert(file('README.md').includes('/assets/pass-'+lang+'.png?v='+version))
  })
  test(lang+' offers an upgrade from every earlier pass, including the embedded video pass',async()=>{
    assert.equal(compare('0.2.10','0.2.9'),1)
    for (const previous of ['0.1.0','0.2.0','0.2.1','0.2.2','0.2.3','0.2.4','0.2.5','0.2.6','0.2.7','0.2.8','0.2.9','0.2.10','0.2.11','0.2.12','0.2.13','0.2.14','0.2.15'])
      assert.equal((await verifiedUpdate(previous,version,lang,file)).version,pub.version)
  })
}
