// Each event is owned by one match, not by the account or the gallery.
let agreed=false,met=new Set(),ledger=[],bondMessage='',bondUntil=0
const casual=[
 ['同一班船','下次出航记得找我，早班船的饭团可好吃了。'],
 ['第一封战报','下次出征我还是你的副官，表格就交给我。'],
 ['临时借书证','这次合作很愉快，你的借阅期限延长到秋天了。'],
 ['观星搭子','你负责找流星，我负责拍糊，下次一起呀。'],
 ['散场汽水','喝完这瓶就回家，明天食堂见。'],
 ['雪地里的存档','我替你把进度留着，想再挑战的时候叫我。'],
 ['归途','这一班车赶不上了，幸好我们还能走回去。'],
 ['收到请回答','再敲两下，让我知道队友都安全回家了。']
]
const habits=[
 '夺取不同哨站，前两座分别 +12、+6。',
 '首次驻守满 2 秒 +10，首次在主城周围消灭敌兵 +8。',
 '首次成功夹击 +12，独占中央王座累计 12 秒 +6。',
 '亲手击破两座石障，分别 +12、+6。'
]
const sketchFans=[[0,3],[1,0],[3,2],[2,1]]
function resetBonds(){
 affinity=teams.map(()=>20);met.clear();ledger=[];agreed=false;bondUntil=0;bondMessage=''
}
function bond(i,by,why,key){
 if(mode!=='play'||met.has(key))return
 met.add(key)
 let was=affinity[i];affinity[i]=Math.max(0,Math.min(100,was+by));let delta=affinity[i]-was
 if(!delta)return
 let message=teams[i].name+' '+(delta>0?'+':'')+delta+' · '+why
 ledger.unshift(message);bondMessage=message;bondUntil=time+3
}
function everyone(why,key){
 for(let i=0;i<4;i++)bond(i,5,why,key+i)
 bondMessage='全员 +5 · '+why
}
function progressBonds(){
 for(let p of camps)if(p.owner===me&&!posts.has(p)){
   posts.add(p)
   if(posts.size<=2)bond(0,posts.size===1?12:6,'夺取补给哨站','post'+posts.size)
 }
 if(throneSeconds>=12-1e-6){
   bond(2,6,'守住王座','king')
   if(!met.has('common0'))everyone('四城广播恢复','common')
 }
}
function rankings(){
 let peak=Math.max(...affinity)
 return teams.filter(t=>affinity[t.i]===peak).map(t=>t.i)
}
function scoreHUD(){
 for(let t of teams){
   let label=t.el.querySelector('.bondScore')
   label.textContent='♥ '+affinity[t.i]
   label.title='本局好感度 '+affinity[t.i]+' / 100'
 }
 let toast=$('bondToast')
 toast.hidden=mode!=='play'||time>=bondUntil
 if(!toast.hidden)toast.textContent='♥ '+bondMessage
}
function rankText(v){return v>=85?'挚爱':v>=60?'心动':v>=35?'亲近':'相识'}
function scoreCards(){
 return teams.map((t,i)=>'<div class="affCard" style="--t:'+t.light+'"><b>'+t.name+'</b><strong>♥ '+affinity[i]+' · '+rankText(affinity[i])+'</strong><div class="meter"><i style="width:'+affinity[i]+'%"></i></div><div>'+habits[i]+'</div></div>').join('')
}
function ledgerHTML(){
 return '<div class="affGrid">'+scoreCards()+'</div><div class="events">'+(ledger.length?ledger.map(s=>'<p>'+s+'</p>').join(''):'开局每人 20 点。选择搭档后，她先得到 4 点好感。')+'</div>'
}
$('bonds').onclick=()=>{
 if(story.open||panel.open||mode==='end')return
 keys.clear();drag=panning=null
 show('心动手账','<div class="guide">每局独立计算。对话、群聊剧场和战术都会改变好感。终局由最高分角色来见你，并列才需选择。60 分起进入恋爱线，胜败各有不同。关闭剧情也能通过战斗积累好感。</div>'+ledgerHTML()+'<p class="guide">独占王座累计 12 秒时全员 +5，亲手攻破对方主城使她 −4。每项行动仅首次计分，哨站、石障各记两次。<br>当前进度　哨站 '+posts.size+' 座 · 王座 '+Math.floor(throneSeconds+1e-6)+' 秒</p>')
}
function letters(){
 chapter=2
 scene(me,'三条未读私信','02　/　其他三座城同时发来邀约','你手机一直在震。要去看看吗？……看完还会回来吧？')
 $('setting').textContent='选一条私信打开。是否赴约，由你决定。'
 for(let t of teams)if(t.i!==me)choice(t.name+'　'+t.role,'♥ '+affinity[t.i]+'　查看',()=>crossroads(t.i),t.i)
}
function kindFor(id){return id===8?'secret':affinity[id%4]>=60?'love':'friend'}
let currentKind='friend',versions=new Set(),viewingId=-1
const versionKey='FourRealms.Pinned.variants.v2'
try{let saved=JSON.parse(localStorage.getItem(versionKey)||'[]');if(Array.isArray(saved))versions=new Set(saved)}catch{}
function rememberVersion(id){
 versions.add(id+':'+currentKind)
 try{localStorage.setItem(versionKey,JSON.stringify([...versions]))}catch{persistent=false}
}
function versionLine(id,kind){return kind==='friend'?'「'+casual[id][1]+'」':line(id)}
function versionTitle(id,kind){return kind==='friend'?casual[id][0]:endings[id][0]}
function versionLabel(id,k){return id===8?'隐藏结局':(k==='love'?'恋爱':'战友')+' · '+outcome(id)}
function previewVersion(id,kind){
 $('largeCaption').textContent=versionLine(id,kind)
 $('largeTitle').textContent=ownerName(id)+'　·　'+versionLabel(id,kind)+'　/　'+versionTitle(id,kind)
 let toggle=$('changeLine'),other=kind==='love'?'friend':'love'
 toggle.hidden=id===8||!versions.has(id+':'+other)
 toggle.textContent=other==='friend'?'战友台词':'恋爱台词'
 toggle.onclick=()=>previewVersion(id,other)
}
function endStory(won,summary){
 let leaders=rankings(),id=leaders[0],shared=plot&&won&&secretReady&&Math.min(...affinity)>=35
 if(!shared&&leaders.length===1){finish(won,summary,id);return}
 postGame=true
 scene(id,shared?'四城频道的邀请':'同一刻的消息','终章　/　心动手账',shared?'五人群聊已经建好了。想留在这里，还是和我单独走一段？':'我们同时收到了消息。今晚，你先打开谁的窗口？')
 $('setting').textContent=leaders.length>1?'好感度并列第一。请选择一位进入个人结局。':'你与四个人都足够亲近，可以赴四城之约。'
 for(let i of leaders)choice(teams[i].name+'　'+teams[i].role,'♥ '+affinity[i]+' · '+(affinity[i]>=60?'恋爱':'战友'),()=>finish(won,summary,i),i)
 if(shared)choice('✦　打开五人群聊','特别邀请',()=>joinChat(summary))
}
function finish(won,summary,i){
 let secret=i===8,id=secret?8:i+(won?0:4),b=scripts[i],own=i===me
 currentKind=kindFor(id);rememberVersion(id)
 let love=currentKind==='love'
 let title=versionLabel(id,currentKind)+'　·　'+ownerName(id)+'　/　'+versionTitle(id,currentKind)
 let storyText=secret?'四家争了一整晚的首页，最后挂上去的却是一张合照。你刚点完置顶，就收到四条一模一样的私信。「明天还来吗？」':love?
   (own?'她把你的备注从「指挥官」改成了你的名字。':i===guest&&agreed?'约好一起走的人，果然在等你。':'排在最前面的那条消息，来自战场另一侧。')+(won?b.end[own&&invited>=0?invited:1]:b.after):''

 if(!love&&!secret)storyText=['她把最后一颗饭团掰成两半，在饭盒上写了两个名字。','她替你整理好下一次远征的补给清单，把休息写在了第一行。','她把你的名字工工整整写进了赤书院的同伴名册。','她发来一张自拍。照片背后写着「最佳队友」，还有一枚猫爪印。'][i]
 let top=secret?'全员亲近　·　四城频道已接通':'♥ '+affinity[i]+' / 100　·　'+rankText(affinity[i])+'　·　'+(love?'心动相约':'并肩作战')
 let chat=plot?'<p>'+storyText+'</p>'+(love&&!own?'<p class="goodbye">'+scripts[me].bye+'</p>':'')+(answers.length?'<b>你发过的消息</b><p>'+answers.join('<br>')+'</p>':''):''
 show(title,'<details><summary>'+top+'　·　查看本局</summary><div class="result">'+summary+'　·　出战 '+teams[me].name+'</div>'+chat+ledgerHTML()+'</details>',id)
 $('caption').textContent=versionLine(id,currentKind)
 if(!secret)$('detail').prepend(profile(i))
 if(plot&&broadcasts.length){let archive=document.createElement('details'),title=document.createElement('summary'),content=document.createElement('div');title.textContent='四城群聊 · '+broadcasts.length+' 段';content.className='history';feedList(content);archive.append(title,content);$('detail').append(archive)}
 panel.scrollTop=0
}
