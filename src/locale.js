// A URL override works for shared links and in browsers that block storage.
const modelWars = (() => {
  const key = 'PinnedRealms.language'
  const valid = locale => locale === 'en' || locale === 'zh'
  const params = new URLSearchParams(location.search)
  const override = params.get('lang')
  const campaign = params.get('mode') === 'campaign'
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
  let currentSeed=seed,currentHero=hero
  function preserveMap(url){
    if(currentSeed)url.searchParams.set('seed',String(currentSeed))
    if(currentHero>=0)url.searchParams.set('hero',roster[currentHero])
  }
  function rememberMap(n,i){
    if(currentSeed===n&&currentHero===i)return
    currentSeed=n;currentHero=i
    if(editionLink){
      const url=new URL(editionLink.href)
      preserveMap(url);editionLink.href=url.href
    }
  }
  if (editionLink) {
    const url = new URL(editionLink.href)
    url.searchParams.set('lang', language)
    if (campaign) url.searchParams.set('mode','campaign')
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
  return { language, switchLanguage, campaign, hero, seed, rememberMap }
})()
