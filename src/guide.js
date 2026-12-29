// Give each topic a short page. Detailed module notes stay
// available in their own disclosure, including links to art credits.
const handbook=(()=>{
  const chapters=/* BOOK */,ui=/* TEXT */
  const original=$('help').onclick,detail=$('detail')
  function el(tag,cls,label){
    const element=document.createElement(tag)
    if(cls)element.className=cls
    if(label)element.textContent=label
    return element
  }
  function open(){
    original()
    const pages=el('div','quick-guide'),tabs=el('div','guide-tabs')
    const header=el('div','guide-lead'),text=el('div','guide-copy'),menu=el('div','guide-menu')
    const nav=el('div','guide-chapters')
    const all=el('details','guide-book')
    all.append(el('summary','',ui.more))
    const content=Array.from(detail.childNodes||detail.children)
    const rivals=content.find(node=>node.className==='field-notes')
    for(const node of content)if(node!==rivals)all.append(node)
    const items=[...chapters.map(p=>p.name),ui.rivals]
    const buttons=items.map((s,i)=>{
      const b=el('button','',s)
      b.onclick=()=>select(i)
      tabs.append(b);return b
    })
    const badge=avatar(me)
    const intro=el('div'),title=el('h3'),copy=el('div')
    intro.append(title,copy);header.append(badge,intro)
    const prev=el('button','',ui.previous),next=el('button','',ui.next)
    const count=el('strong')
    nav.append(prev,count,next)
    if(mode==='pick'){
      const tryIt=el('button','try-practice',ui.practice)
      tryIt.onclick=()=>academy.open()
      menu.append(tryIt)
    }
    function select(i){
      buttons.forEach((b,j)=>b.setAttribute?.('aria-pressed',String(i===j)))
      const chapter=chapters[i]
      text.replaceChildren()
      if(chapter){
        header.hidden=false
        title.textContent=chapter.name;copy.textContent=chapter.lead
        for(const [key,body] of chapter.items){
          const entry=el('div','guide-entry')
          entry.append(el('b','',key),el('div','',body))
          text.append(entry)
        }
      }else{
        header.hidden=true
        if(rivals){text.append(rivals);rivals.open=true;rivals.ontoggle?.()}
      }
      count.textContent=(i+1)+' / '+items.length
      prev.disabled=i===0;next.disabled=i===items.length-1
      prev.onclick=()=>select(Math.max(0,i-1))
      next.onclick=()=>select(Math.min(items.length-1,i+1))
      all.open=false;detail.scrollTop=0;panel.scrollTop=0
    }
    pages.append(tabs,header,text,nav,menu,all)
    detail.replaceChildren(pages)
    select(0)
    buttons[0].focus?.({preventScroll:true})
  }
  $('help').onclick=open
  return {open}
})()
