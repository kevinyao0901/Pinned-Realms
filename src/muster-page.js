(()=>{
  let remove=null
  const d=document,params=new URLSearchParams(location.search)
  let lang=params.get('lang')==='zh'?'zh':'en'
  const hero=Math.max(0,['deepseek','gpt','claude','gemini'].indexOf(params.get('hero')))
  const home=d.querySelector('#musterHall')
  // Only the standalone yard has its own language switch.
  labels.en.language=labels.en.council.words.lang='中文'
  const redraw=keep=>{
    if(remove)remove()
    const ui=labels[lang]
    d.documentElement.lang=lang==='zh'?'zh-CN':'en'
    d.title=ui.title+' · '+(lang==='zh'?'模型争霸':'Model Wars')
    remove=musterApp(home,ui,voices[lang],hero,{
      home:'https://kevinyao0901.github.io/Pinned-Realms/?lang='+lang,
      keep,council:!keep&&params.get("mode")==="council",orders:params.get("mode")==="orders",
      language:state=>{lang=lang==='zh'?'en':'zh';redraw(state)}
    })
  }
  redraw()
})()
