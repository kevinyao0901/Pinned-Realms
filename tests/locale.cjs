const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm')
const variant=require('./engine.cjs')
const origin='https://example.test/Pinned-Realms/'
function enter(html,href,storage=new Map(),allow=false) {
 const data={changed:null,asked:0}
 const script=html.split('<script id="locale">')[1].split('</script>')[0]
 const target=html.match(/id="switchEdition" href="([^"]+)"/)
 const link=target&&{href:new URL(target[1],href).href}
 const env={URL,URLSearchParams,
   history:{state:null,replaceState:(state,title,url)=>data.history=url},
   location:{href,search:new URL(href).search,replace:url=>data.changed=url},
   confirm:()=>{data.asked++;return allow},
   localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},
   document:{documentElement:{},currentScript:{before:tag=>data.chosen=tag},
     getElementById:id=>id==='switchEdition'?link:{content:{cloneNode:()=>id}}}}
 const api=vm.runInNewContext(script+'\nmodelWars',env)
 const active=api.language
 assert.equal(data.chosen,'layout-'+active)
 assert.equal(env.document.documentElement.lang,active==='en'?'en':'zh-CN')
 assert.equal(env.document.title,active==='en'?'Model Wars':'模型争霸')
 if(link)assert.equal(new URL(link.href).searchParams.get('lang'),active)
 return {api,data,link}
}
for(const type of ['Desktop','Mobile']) {
 const online=fs.readFileSync(type.toLowerCase()+'.html','utf8')
 const offline=fs.readFileSync('dist/Pinned-'+type+'.html','utf8')
 assert.equal((offline.match(/\ssrc="data:image\/webp;base64,/g)||[]).length,13)
 const artwork=Array.from(online.matchAll(/data-src="(assets\/[a-z]+\d+\.webp)"/g),m=>m[1])
 assert(artwork.includes('assets/cup0.webp')&&artwork.includes('assets/hall0.webp'))
 assert.equal(new Set(artwork).size,artwork.length)
 assert.equal((offline.match(/data-src="data:image\/webp;base64,/g)||[]).length,artwork.length)
 for(const en of [true,false]) {
   assert.equal(variant(online,en),variant(offline,en))
   new Function(variant(online,en))
 }
 for(const html of [online,offline]){
   const url=(html===online?origin:'file:///D:/Games/')+type.toLowerCase()+'.html?v=1.2.0'
   const cup=enter(html,url+'&mode=league&hero=claude&seed=147&rule=conquest')
   assert(cup.api.league&&!cup.api.campaign&&!cup.api.daily&&!cup.api.market&&!cup.api.appeal)
   assert.equal(cup.api.hero,2)
   cup.api.switchLanguage(false)
   for(const dest of [cup.data.changed,cup.link?.href].filter(Boolean)){
     const query=new URL(dest).searchParams
     assert.equal(query.get('mode'),'league')
     assert.equal(query.get('hero'),'claude')
     assert.equal(query.get('seed'),'147')
     assert.equal(query.get('rule'),'conquest')
   }
   cup.api.setRoute('')
   cup.api.switchLanguage(false)
   assert(!new URL(cup.data.changed).searchParams.has('mode'))
   const fair=enter(html,url+'&mode=market&hero=claude')
   assert(fair.api.market&&!fair.api.practice&&!fair.api.campaign&&!fair.api.daily)
   fair.api.switchLanguage(false)
   assert.equal(new URL(fair.data.changed).searchParams.get('mode'),'market')
   const drill=enter(html,url+'&mode=practice&hero=gpt')
   assert(drill.api.practice&&!drill.api.campaign&&!drill.api.daily)
   drill.api.switchLanguage(false)
   assert.equal(new URL(drill.data.changed).searchParams.get('mode'),'practice')
   const news=enter(html,url+'&mode=daily&hero=gemini')
   assert(news.api.daily&&!news.api.campaign);assert.equal(news.api.hero,3)
   news.api.switchLanguage(false)
   assert.equal(new URL(news.data.changed).searchParams.get('mode'),'daily')
   const journey=enter(html,url+'&lang=zh&mode=campaign&hero=Claude')
   assert(journey.api.campaign);assert.equal(journey.api.hero,2)
   journey.api.switchLanguage(false)
   assert.equal(new URL(journey.data.changed).searchParams.get('mode'),'campaign')
   const atlas=enter(html,url+'&seed=147&hero=gpt')
   assert.equal(atlas.api.seed,147)
   assert.equal(enter(html,url+'&seed=2147483646').api.seed,0)
   assert.equal(enter(html,url+'&seed=21.0').api.seed,0)
   atlas.api.rememberMap(82,3);atlas.api.switchLanguage(false)
   for(const loc of [atlas.data.changed,atlas.link?.href].filter(Boolean)){
     const query=new URL(loc).searchParams
     assert.equal(query.get('seed'),'82');assert.equal(query.get('hero'),'gemini')
   }
   const returnToFree=enter(html,url+'&mode=campaign&hero=gpt&seed=147')
   returnToFree.api.setRoute('',false)
   returnToFree.api.rememberMap(89,2)
   if(html===online){
     const qs=new URL(returnToFree.data.history).searchParams
     assert(!qs.has('seed'));assert(!qs.has('mode'))
     assert.equal(qs.get('hero'),'claude')
     assert(!new URL(returnToFree.link.href).searchParams.has('mode'))
     returnToFree.api.setRoute('',true)
     assert.equal(new URL(returnToFree.data.history).searchParams.get('seed'),'89')
   }else assert.equal(returnToFree.data.history,undefined)
   returnToFree.api.switchLanguage(false)
   assert(!new URL(returnToFree.data.changed).searchParams.has('mode'))
   assert(enter(html,url).api.riverside)
   assert(!enter(html,url+'&seed=147').api.riverside)
   assert(!enter(html,url+'&rule=rush').api.riverside)
   for(const mode of ['story','war']){
     const visit=enter(html,url+'&mode='+mode+'&hero=gemini')
     assert.equal(visit.api.riverside,mode==='story')
     visit.api.switchLanguage(false)
     assert.equal(new URL(visit.data.changed).searchParams.get('mode'),mode)
   }
   const memory=new Map()
   let session=enter(html,url,memory)
   assert.equal(session.api.language,'en')
   session.api.switchLanguage(false)
   assert.equal(session.data.changed,url+'&lang=zh')
   assert.equal(enter(html,url,memory).api.language,'zh')
   assert.equal(enter(html,url+'&lang=en',memory).api.language,'en')
   assert.equal(enter(html,url+'&lang=other').api.language,'en')
   session=enter(html,url,memory)
   session.api.switchLanguage(true)
   assert.equal(session.data.asked,1)
   assert.equal(session.data.changed,null)
   session=enter(html,url,memory,true)
   session.api.switchLanguage(true)
   assert.equal(enter(html,session.data.changed,memory).api.language,'en')
   const blocked={get(){throw Error('disabled')},set(){throw Error('disabled')}}
   session=enter(html,url,blocked)
   session.api.switchLanguage(false)
   assert.equal(enter(html,session.data.changed,blocked).api.language,'zh')
 }
}
const root=fs.readFileSync('index.html','utf8')
const script=root.split('<script>')[1].split('</script>')[0]
for(const [agent,points,query,expected] of [['Desktop',0,'','desktop'],['Android',3,'?mode=daily&hero=claude&lang=zh','mobile'],['Android',3,'?lang=en&hero=gpt&seed=147','mobile'],['Desktop',0,'?seed=1e5','desktop'],['Android',3,'?lang=zh','mobile'],['Macintosh',4,'?lang=en','mobile'],['iPhone',4,'?device=desktop&lang=zh','desktop'],['Desktop',0,'?device=mobile','mobile'],['Android',3,'?mode=campaign&lang=zh&hero=GPT','mobile'],['Desktop',0,'?mode=campaign&hero=gemini','desktop'],['Android',3,'?mode=practice&hero=gpt','mobile'],['Desktop',0,'?mode=market&hero=claude','desktop'],['Desktop',0,'?mode=bogus&hero=none','desktop'],['Desktop',0,'?mode=war&lang=zh','desktop'],['iPhone',4,'?mode=story&hero=gemini','mobile']]){
 let target
 vm.runInNewContext(script,{URL,URLSearchParams,location:{search:query,replace:to=>target=new URL(to)},
 navigator:{userAgent:agent,maxTouchPoints:points},document:{getElementById:id=>({href:origin+id+'.html'})}})
 assert(target.pathname.endsWith('/'+expected+'.html'))
 const params=new URLSearchParams(query)
 assert.equal(target.searchParams.get('mode'),['daily','campaign','practice','market','war','story'].includes(params.get('mode'))?params.get('mode'):null)
 assert.equal(target.searchParams.get('seed'),params.get('seed')==='147'?'147':null)
 const hero=params.get('hero')?.toLowerCase()
 assert.equal(target.searchParams.get('hero'),['deepseek','gpt','claude','gemini'].includes(hero)?hero:null)
 assert.equal(target.searchParams.get('lang'),new URLSearchParams(query).get('lang'))
}
console.log('English default, Chinese switch, storage fallback, confirmation, edition routing and offline parity passed')
