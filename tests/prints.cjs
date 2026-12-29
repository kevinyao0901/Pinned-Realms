function checkPrintIndex(source){
  const make=new Function(source+'\nreturn makePrintIndex')()
  const ok=(a,n)=>{if(!a)throw Error(n)}
  const store=value=>({getItem:()=>value,setItem:(k,v)=>{value=v}})
  for(const bad of ['-1','256','3.5',null,'no','0007',' ','Infinity',8]){
    const b=make(store(bad))
    ok(!b.seen().length&&!b.has(-1)&&!b.has(9)&&!b.award(4,1)&&!b.award(0,-1),'invalid save and actors')
    ok(!b.award(0,4)&&!b.award(.5,1)&&b.step(0,1)===-1,'only real votes count')
  }
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    const storage=store(null),a=make(storage)
    const n=i+(j===i?0:4)
    const r=a.award(i,j)
    ok(r.fresh&&r.n===n&&a.has(n)&&!a.pair(i)&&a.seen().length===1,'own result')
    ok(a.step(n,1)===n&&a.step(n,-1)===n,'single print')
    const b=make(storage)
    ok(b.has(n)&&!b.award(i,j).fresh,'duplicate after reload')
    const other=b.award(i,j===i?(i+1)%4:i)
    ok(other.fresh&&other.n===(n^4)&&b.pair(i),'both sides')
    ok(b.step(n,-1)===(n^4)&&b.step(n,1)===(n^4),'skip locks')
    a.award((i+1)%4,1)
    ok(make(storage).seen().length===3,'preserve another tab')
  }
  for(let bits=0;bits<256;bits++){
    const a=make(store(String(bits))),list=a.seen()
    for(let i=0;i<8;i++)ok(a.has(i)===!!(bits&1<<i),'exact bit order')
    for(const n of list){
      ok(a.step(a.step(n,-1),1)===n&&a.step(a.step(n,1),-1)===n,'browse round trip')
      ok(a.step(n,0)===-1&&a.step(n,'1')===-1,'ignore malformed navigation')
    }
    if(list.length)ok(a.step(list[0],-1)===list.at(-1),'wrap')
  }
  const fail=()=>{throw Error('blocked')}
  const q=make({getItem:fail,setItem:fail})
  q.award(1,2)
  ok(q.has(5)&&!q.portable(),'ephemeral access')
}
function testInkUI(source,ui,tales){
  let focus,store,disabled=false
  function assert(ok,label){if(!ok)throw new Error(label)}
  class Tag{
    constructor(tag){
      this.tagName=tag.toUpperCase()
      this.list=[];this.attributes={};this.style={setProperty:(k,v)=>this.style[k]=v}
      const set=new Set()
      this.classList={add:k=>set.add(k),remove:k=>set.delete(k),contains:k=>set.has(k),toggle:(k,on)=>on?set.add(k):set.delete(k)}
      this.open=false;this.isConnected=false;this.textContent='';this.scrollTop=0
      this.clientWidth=364;this.clientHeight=250;this.scrollWidth=1104;this.scrollHeight=620
    }
    append(...items){for(const a of items){a.isConnected=true;a.parentNode=this;this.list.push(a)}}
    prepend(...items){for(const a of items){a.isConnected=true;a.parentNode=this}this.list.unshift(...items)}
    setAttribute(k,v){this.attributes[k]=v}
    getAttribute(k){return this.attributes[k]}
    get firstChild(){return this.list[0]}
    remove(){this.isConnected=false;if(this.parentNode)this.parentNode.list=this.parentNode.list.filter(x=>x!==this)}
    getBoundingClientRect(){return {width:364,height:205,left:0,top:0}}
    replaceChildren(...items){this.list=[];this.append(...items)}
    focus(){focus=this}
    showModal(){this.open=true}
    close(){this.open=false}
    all(cls){return [...(this.className===cls||this.tagName===cls?[this]:[]),...this.list.flatMap(x=>x.all(cls))]}
    one(cls){const r=this.all(cls)[0];assert(r,'missing '+cls);return r}
    click(){if(!this.disabled)this.onclick?.({target:this,stopPropagation(){}})}
  }
  const body=new Tag('body'),document={body,createElement:t=>new Tag(t)}
  const teams=['Whale','Dragon','Noble','Cat'].map(name=>({name,light:'#eee'}))
  const storage={getItem:k=>{if(disabled)throw Error();return store},setItem:(k,v)=>{if(disabled)throw Error();store=v}}
  const srcTag={content:{querySelector:css=>({getAttribute:()=>css.slice(13,14)+'.webp'})}}
  const $=k=>k==='printSources'?srcTag:null
  const game=new Function('document','teams','localStorage','$','avatar',source
    .replace('/* TEXT */',()=>JSON.stringify(ui))
    .replace('/* STORY */',()=>JSON.stringify(tales))+'\nreturn ballotPrints')
  const make=()=>game(document,teams,storage,$,i=>new Tag('canvas'))
  let book=make()
  const host=new Tag('div'),count=()=>body.all('IMG').length
  const cancel=()=>body.firstChild.oncancel({preventDefault(){}})
  const nav=key=>book.shortcut({key,preventDefault(){}})
  book.link(host)
  assert(!book.isOpen()&&host.firstChild.textContent.includes('0/8'),'start closed')
  host.firstChild.click()
  assert(book.isOpen()&&!count()&&body.all('ink-tile').length===8,'no art on locked cards')
  assert(body.all('ink-tile').every(q=>q.disabled),'locks')
  cancel()
  assert(!book.isOpen()&&focus===host.firstChild,'return to rules')
  for(let i=0;i<4;i++){
    const story=i!==2,side=new Tag('div')
    book.award(i,i,side,story)
    assert(side.all('IMG').length===Number(story),'obey story setting')
    side.one('ink-open').click()
    assert(body.one('H3').textContent===tales[i][0]&&!body.all('ink-pair').length,'correct picture')
    const crop=body.one('ink-crop')
    crop.onclick({target:crop.one('IMG'),clientX:225,clientY:122})
    assert(crop.classList.contains('ink-zoom')&&crop.scrollLeft>0,'zoom')
    crop.onpointerdown({target:crop.one('IMG'),pointerType:'mouse',button:0,clientX:105,clientY:228})
    const start=crop.scrollLeft
    crop.onpointermove({clientX:90,clientY:228})
    assert(crop.scrollLeft===start+15,'mouse drag')
    crop.onpointerup()
    cancel();assert(!crop.classList.contains('ink-zoom')&&book.isOpen(),'escape fit')
    cancel();assert(body.all('ink-tile').length===8&&count()===i*2+1,'escape album')
    cancel();assert(focus===side.one('ink-open'),'return to report')
    const loss=new Tag('div')
    book.award(i,(i+1)%4,loss,story)
    loss.one('ink-open').click()
    assert(body.one('ink-pair').one('SPAN').textContent===ui.pairs[i],'secret dialogue')
    assert(body.one('H3').textContent===tales[i+4][0],'lost own print')
    nav('ArrowLeft');assert(body.one('H3').textContent===tales[i][0],'previous')
    nav('ArrowRight');assert(body.one('H3').textContent===tales[i+4][0],'next')
    const img=body.one('IMG');img.onerror()
    assert(body.one('ink-scene').firstChild.textContent===ui.missing&&!count(),'fallback')
    body.one('ink-scene').one('BUTTON').click()
    assert(count()===1,'retry')
    body.one('ink-close').click();assert(!book.isOpen()&&!count(),'close restores report')
  }
  host.firstChild.click()
  assert(count()===8,'all unlocked')
  body.one('ink-close').click()
  assert(host.firstChild.textContent.includes('8/8'),'counter refresh')
  disabled=true;book=make()
  const tmp=new Tag('div');book.award(0,0,tmp,false)
  tmp.one('ink-open').click()
  assert(body.one('ink-note').textContent===ui.volatile,'ephemeral notice')
  cancel();cancel()
}
const read=file=>require('node:fs').readFileSync('src/'+file,'utf8').replace(/^\uFEFF/,'')
const source=read('print-index.js')
checkPrintIndex(source)
for(const lang of ['en','zh'])testInkUI(source+'\n'+read('prints.js'),JSON.parse(read('prints-ui.json'))[lang],JSON.parse(read('prints-tales.json'))[lang])
console.log('Front Page album verified')
