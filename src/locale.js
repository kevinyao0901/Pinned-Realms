// A URL override works for shared links and in browsers that block storage.
const modelWars = (() => {
  const key = 'PinnedRealms.language'
  const valid = locale => locale === 'en' || locale === 'zh'
  const params = new URLSearchParams(location.search)
  const override = params.get('lang')
  const riverside=params.get('mode')==='story'||(!params.get('mode')&&!params.has('seed')&&!params.has('rule'))
  const campaign = params.get('mode') === 'campaign'
  const daily=params.get('mode')==='daily'
  const practice=params.get('mode')==='practice'
  const backup=params.get('mode')==='backup'
  const league=params.get('mode')==='league'
  const appeal=params.get('mode')==='appeal'
  const market=params.get('mode')==='market'
  let rule=['rush','conquest'].includes(params.get('rule'))?params.get('rule'):'standard'
  function setRule(value){
    rule=['rush','conquest'].includes(value)?value:'standard'
    updateLinks()
  }
  const mapCode=params.get('seed')
  const seed=/^[0-9]{1,10}$/.test(mapCode)&&+mapCode>0&&+mapCode<=2147483645?+mapCode:0
  const roster=['deepseek','gpt','claude','gemini']
  const hero = roster.indexOf((params.get('hero')||'').toLowerCase())
  let preference
  try { preference = localStorage.getItem(key) } catch {}
  const language = valid(override) ? override : valid(preference) ? preference : 'en'
  const english = language === 'en'
  const root = document.documentElement
  root.lang = english ? 'en' : 'zh-CN'
  document.title = english ? 'Model Wars' : '模型争霸'
  const layout = document.getElementById('layout-' + language)
  document.currentScript.before(layout.content.cloneNode(true))
  const editionLink = document.getElementById('switchEdition')
  let currentSeed=seed,currentHero=hero,currentMode=params.get('mode')==='story'?'story':params.get('mode')==='war'?'war':campaign?'campaign':daily?'daily':practice?'practice':market?'market':backup?'backup':appeal?'appeal':league?'league':''
  let pinned=!!seed
  function preserveMap(url){
    if(rule==='standard')url.searchParams.delete('rule')
    else url.searchParams.set('rule',rule)
    if(currentMode)url.searchParams.set('mode',currentMode)
    else url.searchParams.delete('mode')
    if(currentSeed)url.searchParams.set('seed',String(currentSeed))
    if(currentHero>=0)url.searchParams.set('hero',roster[currentHero])
  }
  function updateLinks(){
    // Keep explicitly loaded charts in the address bar. Unseeded visits
    // should continue to roll a new map on refresh.
    try{
      const url=new URL(location.href)
      if(url.protocol==='https:'||url.protocol==='http:'){
        preserveMap(url)
        if(!pinned)url.searchParams.delete('seed')
        if(url.href!==location.href)history.replaceState(history.state,'',url.href)
      }
    }catch{}
    if(editionLink){
      const url=new URL(editionLink.href)
      preserveMap(url);editionLink.href=url.href
    }
  }
  function rememberMap(n,i){
    if(currentSeed===n&&currentHero===i)return
    currentSeed=n;currentHero=i;updateLinks()
  }
  function setRoute(name,keep=pinned){
    if(currentMode===name&&pinned===keep)return
    currentMode=name;pinned=keep;updateLinks()
  }
  if (editionLink) {
    const url = new URL(editionLink.href)
    url.searchParams.set('lang', language)
    preserveMap(url)
    editionLink.href = url.href
  }
  function switchLanguage(inBattle) {
    if (inBattle && !confirm(english
      ? 'Switch to Chinese and return to the title screen? This ends the current battle.'
      : '切换为英文并返回选将界面？当前对局将结束。')) return
    const next = english ? 'zh' : 'en'
    try { localStorage.setItem(key, next) } catch {}
    const url = new URL(location.href)
    url.searchParams.set('lang', next)
    preserveMap(url)
    location.replace(url.href)
  }
  return { language, riverside, switchLanguage, campaign, daily, practice, market, backup, appeal, league, hero, seed, rememberMap, setRoute, setRule, get rule(){return rule} }
})()
