// Each event is owned by one match, not by the account or the gallery.
let agreed=false,met=new Set(),ledger=[]
const casual=[
 ['潮汐港粮册','末班粮船已靠岸。明日开市，米价照旧。'],
 ['归队名册','诸营已归，连落在城外的那匹小马也找回来了。'],
 ['战时旧令','战事已毕，封关的文书也该撤了。第一批归乡的人已在桥头。'],
 ['新版舆图','新图绘好了。每一座桥，我都亲自走了一遍喵。'],
 ['渡口未闭','城门虽失，渡船还在。最后一户人家已经过河了。'],
 ['雪中收兵','余部已集结。等雪小些，我们再把走散的人接回来。'],
 ['留一卷书','旧案和户籍都在。明早我带人清点，先给流民登记。'],
 ['最后一盏灯','塔灯熄了。认准北边那颗星，沿河走，就能找到回去的路。']
]
const habits=[
 '夺取不同哨站，前两座分别 +12、+6。',
 '首次驻守满 2 秒 +10，首次在主城周围消灭敌兵 +8。',
 '首次成功夹击 +12，独占中央王座累计 12 秒 +6。',
 '亲手击破两座石障，分别 +12、+6。'
]
const sketchFans=[[0,3],[1,0],[3,2],[2,1]]
function resetBonds(){
 affinity=teams.map(()=>20);met.clear();ledger=[];agreed=false
}
function bond(i,by,why,key){
 if(mode!=='play'||met.has(key))return
 met.add(key)
 if(key==='edict')chronicle.event('road',me)
 let was=affinity[i];affinity[i]=Math.max(0,Math.min(100,was+by));let delta=affinity[i]-was
 if(!delta)return
 let message=teams[i].name+' '+(delta>0?'+':'')+delta+' · '+why
 ledger.unshift(message)
}
function everyone(why,key){
 for(let i=0;i<4;i++)bond(i,5,why,key+i)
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
function rankText(v){return v>=85?'推心置腹':v>=60?'相知':v>=35?'相熟':'初识'}
function scoreCards(){
 return teams.map((t,i)=>'<div class="affCard" style="--t:'+t.light+'"><b>'+t.name+(mode==='pick'?' · '+portfolios[i]:i===me?' · 相国':' · 使臣')+'</b><strong>'+affinity[i]+' · '+rankText(affinity[i])+'</strong><div class="meter"><i style="width:'+affinity[i]+'%"></i></div><div>'+habits[i]+'</div></div>').join('')
}
function ledgerHTML(){
 return '<div class="affGrid">'+scoreCards()+'</div><div class="events">'+(ledger.length?ledger.map(s=>'<p>'+s+'</p>').join(''):'四城初始信任均为 20。拜相后，受印者增加 4 点。')+'</div>'
}
$('bonds').onclick=()=>{
 if(story.open||panel.open||mode==='end')return
 keys.clear();drag=panning=null
 show('四城信任录','<div class="guide">君臣议事、四城往来和用兵都会影响信任。接纳邻城援手，不会疏远本朝相国。战后最信任你的人会来信，同分可选。信任达到 60 后，公函换成手书。</div>'+ledgerHTML()+'<p class="guide">独占王座累计 12 秒时全员 +5，亲手攻破邻城使对方 −4。每项战术仅首次计分，哨站、石障各记两次。<br>当前进度　哨站 '+posts.size+' 座 · 王座 '+Math.floor(throneSeconds+1e-6)+' 秒</p>')
}
function letters(){
 chapter=2
 const b=scripts[me]
 scene(me,'驿路上的三封信','02　/　两军通使',b.echo[answers[0]===b.first[0]?0:1])
 $('setting').textContent='邻城各遣一使送来补给，关口只够放行一队。请陛下先拆一封，再定取舍。'
 for(let t of teams)if(t.i!==me)choice(t.name+'　'+names[t.i],['粥船','空投','药车','伤药'][t.i]+' · 拆阅',()=>crossroads(t.i),t.i)
}
// Keep the original save keys so previous gallery entries stay unlocked.
function kindFor(id){return id===8?'secret':affinity[id%4]>=60?'love':'friend'}
function editionName(kind){return kind==='love'?'手书':'公函'}
let currentKind='friend',versions=new Set()
const versionKey='FourRealms.Pinned.variants.v2'
try{let saved=JSON.parse(localStorage.getItem(versionKey)||'[]');if(Array.isArray(saved))versions=new Set(saved)}catch{}
function rememberVersion(id){
 versions.add(id+':'+currentKind)
 try{localStorage.setItem(versionKey,JSON.stringify([...versions]))}catch{persistent=false}
}
function versionLine(id,kind){return kind==='friend'?'「'+casual[id][1]+'」':line(id)}
function versionTitle(id,kind){return kind==='friend'?casual[id][0]:endings[id][0]}
function versionLabel(id,k){return id===8?'隐藏结局':editionName(k)+' · '+outcome(id)}
function previewVersion(id,kind){
 $('largeCaption').textContent=versionLine(id,kind)
 $('largeTitle').textContent=ownerName(id)+'　·　'+versionLabel(id,kind)+'　/　'+versionTitle(id,kind)
 let toggle=$('changeLine'),other=kind==='love'?'friend':'love'
 toggle.hidden=id===8||!versions.has(id+':'+other)
 toggle.textContent='读'+editionName(other)
 toggle.onclick=()=>previewVersion(id,other)
}
function endStory(won,summary){
 let leaders=rankings(),id=leaders[0],shared=plot&&won&&secretReady&&Math.min(...affinity)>=35
 if(!shared&&leaders.length===1){finish(won,summary,id);return}
 postGame=true
 scene(me,shared?'四城的联名书':'同刻抵达的信','终章　/　战后议事',shared?'使臣们还没走。陛下，先看案上的信，还是请三位一同入席？':'陛下，几封信同时到了。您想先拆哪一封？')
 $('setting').textContent=shared?'今夜也可召开四城公议。':'选择一封来信，收入本局纪事。'
 for(let i of leaders)choice(teams[i].name+'　'+(i===me?'相国':names[i]+'使臣'),editionName(kindFor(i)),()=>finish(won,summary,i),i)
 if(shared)choice('✦　请三城使臣入席','四城公议',()=>joinChat(summary))
}
function finish(won,summary,i){
 let secret=i===8,id=secret?8:i+(won?0:4),b=scripts[i],own=i===me
 currentKind=kindFor(id);rememberVersion(id)
 const personal=currentKind==='love'
 let title=versionLabel(id,currentKind)+'　·　'+ownerName(id)+'　/　'+versionTitle(id,currentKind)
 let storyText
 if(secret)storyText='四城争了一整夜的首页，最后挂上去的是一份通邮约书。天还没亮，第一封盖着四城官印的信就送到了。打开一看，是昨晚那张合照。'
 else if(!own){
   const source=i===guest&&agreed?'随信送回来的还有那日通关的信物。':'来信盖着'+names[i]+'的印。'
   storyText=source+b.dispatch+'<br>你的相国已把明日的议程压在案角，给这封信腾出了位置。'
 }else if(personal){
   storyText=won?(nightReply<0?b.dispatch:b.end[nightReply]):b.after
 }else storyText=['她递上粮册，袖口还沾着一点面粉。','她逐一点完人马，才收起身后的白翼。','她从厚厚一摞卷宗里抽出最要紧的一页，放在你面前。','她用指尖沿着归途慢慢划过，确认最后一队也平安了。'][i]
 let top=secret?'四城通邮':'相国 '+teams[me].name+'　·　'+(own?'本朝':'邻城')+editionName(currentKind)
 let chat=plot?'<p>'+storyText+'</p>'+(answers.length?'<b>御前议事</b><p>'+answers.join('<br>')+'</p>':''):''
 show(title,'<details><summary>'+top+'　·　查看本局</summary><div class="result">'+summary+'　·　'+names[me]+'</div>'+ferry.epilogue()+engineers.epilogue()+decrees.epilogue()+chat+ledgerHTML()+'</details>',id)
 charts.link($('detail'),!league.finished());chronicle.link();election.epilogue();honors.archive();league.link();homecoming.print()
 $('caption').textContent=versionLine(id,currentKind)
 if(!secret)$('detail').prepend(profile(i))
 if(plot&&broadcasts.length){let archive=document.createElement('details'),title=document.createElement('summary'),content=document.createElement('div');title.textContent='四城群聊 · '+broadcasts.length+' 段';content.className='history';feedList(content);archive.append(title,content);$('detail').append(archive)}
 panel.scrollTop=0
}
