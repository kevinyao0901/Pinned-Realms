const muster=(()=>{
  const ui=/* YARD TEXT */,voices=/* YARD VOICES */
  const gate=$('musterHall')
  let release=null
  function leave(){
    release?.();release=null;gate.close()
  }
  function entry(parent){
    const btn=document.createElement('button')
    btn.className='yard-shortcut'
    btn.setAttribute('aria-haspopup','dialog')
    btn.textContent=ui.entry;btn.type='button'
    btn.onclick=()=>{
      if(gate.open)return
      keys.clear();gate.setAttribute('aria-label',ui.title)
      gate.showModal()
      release=musterApp(gate,ui,voices,me,{exit:leave})
    }
    parent.append(btn)
  }
  gate.oncancel=e=>{e.preventDefault();leave()}
  return {entry,isOpen:()=>gate.open}
})()
