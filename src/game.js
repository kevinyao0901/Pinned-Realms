(function(){

'use strict'
const W=3250,H=1560,sz=13,cols=W/sz,rows=H/sz,fit=1000/W
const $=id=>document.getElementById(id),map=$('map'),ctx=map.getContext('2d'),panel=$('panel'),go=$('go'),PI=Math.PI,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),mid={x:W/2,y:H/2}
function surface(w,h){let s=document.createElement('canvas');s.width=w;s.height=h;return s}
let c=ctx
function r(x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)}
function disk(x,y,w,h,col){for(let j=-h;j<=h;j+=2){let a=Math.round(w*Math.sqrt(1-j*j/(h*h)));r(x-a,y+j,a*2,2,col)}}
const ink='#20203c',cream='#ffedcf',white='#fffef4'
const teams=[['DeepSeek','鲸鱼娘','#70caff','#3885f1','#244cb3',137,131],['GPT','白龙娘','#ffffff','#edf2ff','#637089',863,131],['Claude','大小姐','#ffa178','#ef6846','#ac3841',137,370],['Gemini','猫娘','#d1a2ff','#a06bf0','#6033a6',863,370]].map(([name,role,light,color,dark,x,y],i)=>({name,role,light,color,dark,x,y,i}))
let marchSplit=null,touchInUse=()=>false
let me=0,mode='pick',units=[],time=0,selected=[],drag=null,owner=-1,fx=[],notice=0
let seed=7388,rand=()=>((seed=seed*16807%2147483647)/2147483647)
function poly(p,col,line,w=1){c.beginPath();for(let j=0;j<p.length;j+=2)c.lineTo(p[j],p[j+1]);c.closePath();c.fillStyle=col;c.fill();if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke()}}
function oval(x,y,a,b,col){c.beginPath();c.ellipse(x,y,a,b,0,0,7);c.fillStyle=col;c.fill()}
function stroke(p,col,w){c.beginPath();for(let j=0;j<p.length;j+=2)c.lineTo(p[j],p[j+1]);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function gem(x,y,w,h,a,b){poly([x,y-h,x+w,y,x,y+h,x-w,y],a);poly([x,y-h,x,y+h,x-w,y],b)}
let faces=new Image()

const skills=['物美价廉(','Reset','your account is unhold','一猫看两岸'],desc=['常驻产兵速度 ×1.1，王座加成可叠加','主城立即补足至 20 人，冷却 75 秒','选定可见区域，禁锢敌军 4 秒，冷却 22 秒','依次选择两处，照亮迷雾 12 秒，冷却 24 秒']
const cd=[0,75,22,24],names=['潮汐港','白玉龙庭','赤书院','双星塔']
let aim=false,targets=[],hover=mid,grid=false,fields=new Map(),zones=[],sights=[],mapSeed
let cities=new Image(),ground=new Image(),portraits=new Image()

for(const t of teams){
t.icon=surface(80,80);let el=t.el=document.createElement('button');el.style.setProperty('--c',t.light);t.face=surface(240,240);el.append(t.face);el.insertAdjacentHTML('beforeend','<span><b>'+t.name+'</b>'+t.role+'<i>'+skills[t.i]+'</i></span><em></em>');$('bar').insertBefore(el,go)
el.onclick=()=>{if(go.disabled&&mode==='pick')return;if(mode=='pick'){me=t.i;hud()}else if(mode=='play'){if(me==t.i)all();else parley.open(t.i)}}}

const land=surface(Math.ceil(W*1.25),Math.ceil(H*1.25)),fog=surface(W/2,H/2)
let river,bridges,cliffs,widthAt
function tinted(img,i,city){
let s=surface(480,480),g=s.getContext('2d'),w=img.width/2,h=img.height/2
g.drawImage(img,i%2*w,city?(i<2?0:img.height*.472):Math.floor(i/2)*h,w,city?img.height*(i<2?.468:.528):h,0,0,480,480)
if(i==1){
let pix
try{pix=g.getImageData(0,0,480,480)}catch(error){
// Some browsers allow file:// sprites to draw but refuse pixel access.
if(error.name!=='SecurityError')throw error
const copy=surface(480,480),cg=copy.getContext('2d')
cg.filter='grayscale(95%) brightness(1.25)';cg.drawImage(s,0,0);return copy
}
let d=pix.data
for(let k=0;k<d.length;k+=4){
let a=d[k],b=d[k+1],v=d[k+2],y=k/1920
if((b>a&&b>=v-12)||(city&&b>a*.94&&b>v*.84)||(!city&&y>345&&b>=a-6&&v>=a-8)){
let l=(a+b*2+v)/4,lite=city?Math.min(250,65+Math.sqrt(l/255)*220):Math.min(250,l*1.13+(y>345?72:8))
d[k]=lite-5;d[k+1]=lite;d[k+2]=lite+6
}}
g.putImageData(pix,0,0)}
return s}

let camps=[],cam={x:0,y:0,k:.625},pan=false,panning=null,keys=new Set()
const skinPanel=$('skins')
function skin(t,img,sheet=false){
t.custom=img!==t.basic;t.sheet=sheet?img:null;t.icon=surface(128,128)
let g=t.icon.getContext('2d')
if(sheet)g.drawImage(img,0,0,img.width/8,img.height/11,4,0,120,128)
else g.drawImage(img,0,0,128,128)
let f=t.face.getContext('2d');f.clearRect(0,0,240,240);f.drawImage(t.icon,0,0,240,240)}
function prepare(){
for(let t of teams){let i=t.i,f=surface(320,320);t.el.title=castProfiles[i]
f.getContext('2d').drawImage(faces,i%2*faces.width/2,Math.floor(i/2)*faces.height/2,faces.width/2,faces.height/2,0,0,320,320)
if(portraits){t.vn=surface(420,420);let w=portraits.width/2;t.vn.getContext('2d').drawImage(portraits,i%2*w,Math.floor(i/2)*w,w,w,0,0,420,420)}
t.basic=f;t.city=tinted(cities,i,true);skin(t,f)}}
$('skin').onclick=()=>{keys.clear();$('pickSkin').selectedIndex=me;$('status').textContent='';skinPanel.showModal()}
$('done').onclick=()=>skinPanel.close()
$('restore').onclick=()=>{let t=teams[$('pickSkin').selectedIndex];skin(t,t.basic);$('status').textContent='已恢复 '+t.name}
function loadSkin(url,i,remote){
let img=new Image(),el=$('status');el.textContent='载入中…'
const done=()=>{if(!remote)URL.revokeObjectURL(url)}
img.onload=()=>{let sheet=img.width%8==0&&img.height%11==0&&img.width/img.height<.86
if(remote&&!sheet)el.textContent='图集尺寸不匹配，保留原小人。'
else{skin(teams[i],img,sheet);el.textContent=teams[i].name+(sheet?' 动态图集已载入':' 小人已更换')}done()}
img.onerror=()=>{el.textContent='未能读取，保留当前小人。可选择本地 spritesheet.webp。';done()};img.src=url}
$('online').onclick=()=>{$('pickSkin').selectedIndex=1;loadSkin('https://raw.githubusercontent.com/weit0529/gpt-pet/125c3da9a5dc040518e791fc3d75282aa993755f/spritesheet.webp',1,true)}
$('choose').onclick=()=>$('file').click()
$('file').onchange=e=>{let f=e.target.files[0];if(f)loadSkin(URL.createObjectURL(f),$('pickSkin').selectedIndex,false);e.target.value=''}
function clampCam(){cam.x=Math.max(0,Math.min(W-1000/cam.k,cam.x));cam.y=Math.max(0,Math.min(H-480/cam.k,cam.y))}
function zoom(k,p={x:cam.x+500/cam.k,y:cam.y+240/cam.k}){let prev=cam.k;cam.k=Math.max(fit,Math.min(1.85,k));cam.x=p.x-(p.x-cam.x)*prev/cam.k;cam.y=p.y-(p.y-cam.y)*prev/cam.k;clampCam()}
$('full').onclick=()=>zoom(fit)
$('home').onclick=()=>{let t=teams[me];cam={x:t.x-400,y:t.y-192,k:1.25};clampCam()}
$('plus').onclick=()=>zoom(cam.k*1.3)
$('minus').onclick=()=>zoom(cam.k/1.3)
$('pan').onclick=()=>{pan=!pan;$('pan').textContent=pan?'返回指挥':'拖动地图';map.style.cursor=pan?'grab':'crosshair'}
map.onwheel=e=>{e.preventDefault();if(!drag)zoom(cam.k*(e.deltaY>0?.83:1.2),point(e))}
window.onkeyup=e=>keys.delete(e.code)
window.onblur=()=>{keys.clear();panning=drag=null}


let lakes=[],coast=0,branch=0,fords=[],phase=0
function bay(y){return 76+32*Math.sin(phase+y/95)+19*Math.cos(y/39)+9*Math.sin(y/16)+5*Math.cos(y/7)}
function creek(x){return mid.y-80+38*Math.cos(x/91+phase)+10*Math.sin(x/33)}
function lakeEdge(q,a){return 1+.12*Math.sin(q.p+a*3)+.07*Math.cos(a*5)+.035*Math.cos(a*11)}
function wet(x,y){
if(coast&&(coast==1?x:W-x)<bay(y))return true
if(branch&&(branch==1?x<=river(y):x>=river(y))&&Math.abs(y-creek(x))<20&&!fords.some(f=>Math.abs(x-f)<21))return true
for(let q of lakes){let dx=(x-q.x)/q.w,dy=(y-q.y)/q.h;if(Math.abs(dx)<1.3&&Math.abs(dy)<1.3&&Math.hypot(dx,dy)<lakeEdge(q,Math.atan2(dy,dx)))return true}
return false}
// Terrain is baked once. Removing a pass updates navigation, without moving the rivers.
const cells=Array.from({length:cols*rows},(_,i)=>({x:(i%cols+.5)*sz,y:(Math.floor(i/cols)+.5)*sz,i}))
let index=(x,y)=>Math.floor(x/sz)+cols*Math.floor(y/sz),passes=[],everClear=0
const directions=[-1,1,-cols,cols,cols-1,1-cols,cols+1,-cols-1]
function barrier(x,y){return passes.some(q=>q.hp>0&&Math.abs(q.x-x)<20&&Math.abs(q.y-y)<34)}
function blocked(x,y){return x<13||x>W-13||y<13||y>H-13||barrier(x,y)||wet(x,y)||Math.abs(x-river(y))<widthAt(y)&&!bridges.some(b=>Math.abs(b-y)<=25)||cliffs.some(([a,b,w,h])=>((x-a)/w)**2+((y-b)/h)**2<1)}
function rebuild(){
fields.clear()
for(let p of cells){p.wall=blocked(p.x,p.y);p.links=[]}
for(let p of cells){
if(p.wall)continue
for(let k of directions){
if(k<0)continue
let q=cells[p.i+k];if(!q||q.wall||Math.abs(q.x-p.x)>sz)continue
if(Math.abs(k)!=1&&Math.abs(k)!=cols&&(cells[index(q.x,p.y)].wall||cells[index(p.x,q.y)].wall))continue
if((Math.abs(p.x-river(p.y))<89||branch&&Math.abs(p.y-creek(p.x))<47)&&!clearLine(p,q,1))continue
p.links.push(q);q.links.push(p)
}}
let root=snap(mid),list=[root],seen=new Set(list)
for(let p of list)for(let q of p.links)if(!seen.has(q)){seen.add(q);list.push(q)}
for(let p of cells)if(!seen.has(p))p.wall=true
return !blocked(mid.x,mid.y)&&teams.concat(camps).every(t=>!blocked(t.x,t.y)&&seen.has(cells[index(t.x,t.y)]))&&passes.every(q=>[-1,1].every(k=>!cells[index(q.x+37*k,q.y)].wall))
}
let chartRequest=0
function generate(requested=0){
// Keep the static artwork and roads for immediate rematches on the same map.
// Outpost and barricade objects belong to the battle that just ended.
if(requested&&(requested===mapSeed||requested===chartRequest)){
  const open=passes.some(p=>p.hp<=0)
  camps=camps.map(({x,y})=>({x,y,timer:14,progress:0,owner:-1}))
  passes=passes.map(({x,y,max})=>({x,y,hp:max,max,rock:true}))
  if(open)rebuild()
  else fields.clear()
  return
}
causeways.reset()
for(let attempt=0;attempt<60;attempt++){
// Retry impassable layouts deterministically. Only the accepted map number is shared.
mapSeed=seed=requested?1+(requested-1+attempt*104729)%2147483645:1+Math.floor(Math.random()*2147483645)
let amp=46+rand()*42,sign=rand()<.5?1:-1,rate=105+rand()*30
river=y=>mid.x+sign*amp*Math.sin((y-mid.y)/rate)+11*Math.sin((y-mid.y)/47)
widthAt=y=>31+6*Math.sin(phase+y/50)+2*Math.sin(y/9)
let main=[185+rand()*125,mid.y,H-185-rand()*125]
passes=[main[0]+(mid.y-main[0])*.48,main[2]-(main[2]-mid.y)*.49].map(y=>({x:river(y),y,hp:24,max:24,rock:true}))
bridges=main.concat(passes.map(q=>q.y))
phase=rand()*6.28
coast=rand()<.2?0:rand()<.5?1:2
branch=rand()<.22?0:coast||(rand()<.5?1:2)
fords=branch?[406+rand()*152,985+rand()*140,1325+rand()*53].map(x=>branch==1?x:W-x):[]
let sites=[]
for(let trial=0;trial<90;trial++){
sites=[]
let flip=rand()<.5
for(let side of [0,1])for(let j=0;j<2;j++){
let x=(((side+j)%2==0)==flip?325+rand()*214:1029+rand()*250)
sites.push({x:Math.round(side?W-x:x),y:Math.round(j?1156+rand()*235:189+rand()*212)})}
if(sites.every((a,i)=>sites.slice(i+1).every(b=>dist(a,b)>=1200)))break
sites=[]
}
if(sites.length<4)continue
for(let t of teams)Object.assign(t,sites.splice(Math.floor(rand()*sites.length),1)[0])
camps=[]
// Give each capital a nearby granary and both banks two contested posts.
for(let side of [0,1]){
  const bank=teams.filter(t=>Number(t.x>mid.x)===side).sort((a,b)=>a.y-b.y)
  for(let j=0;j<4;j++){
    for(let retry=0;retry<140;retry++){
      const d=238+rand()*(mid.x-505)
      let p={x:Math.round(side?W-d:d),y:Math.round(j<2?145+rand()*302:495+rand()*(H-990)),timer:14,progress:0,owner:-1}
      if(j===1)p.y=H-p.y
      if(j<2&&dist(bank[j],p)>460)continue
      if(branch&&Math.abs(p.y-creek(p.x))<98||teams.some(t=>dist(t,p)<325)||camps.some(q=>dist(q,p)<325))continue
      camps.push(p);break
    }
  }
}
if(camps.length!==8)continue
lakes=[]
let count=6+Math.floor(rand()*4)
for(let j=0;j<280&&lakes.length<count;j++){
let q={x:225+rand()*(W-450),y:104+rand()*(H-208),w:64+rand()*104,h:42+rand()*52,p:rand()*6}
if(Math.abs(q.x-mid.x)<q.w*1.25+176||branch&&Math.abs(q.y-creek(q.x))<q.h*1.25+85||teams.concat(camps).some(t=>dist(t,q)<q.w*1.3+(t.i!=null?225:90))||lakes.some(t=>dist(t,q)<q.w+t.w+55))continue
lakes.push(q)}
cliffs=[]
for(let j=0;j<360&&cliffs.length<36;j++){
let x=215+rand()*(W-430),y=56+rand()*(H-112),w=45+rand()*75,h=30+rand()*36
if(lakes.some(q=>dist(q,{x,y})<q.w+w)||branch&&Math.abs(y-creek(x))<h+72||Math.abs(x-mid.x)<280||teams.some(t=>dist(t,{x,y})<w+210)||camps.some(t=>dist(t,{x,y})<w+72)||cliffs.some(([a,b,r])=>Math.hypot(x-a,y-b)<r+w+52))continue
cliffs.push([x,y,w,h])}
if(rebuild()){wilds.build(mapSeed);paint();chartRequest=requested;return}
}
throw Error('地图不连通，请重绘。')
}
function snap(p){
let mx=Math.max(1,Math.min(cols-2,Math.floor(p.x/sz))),my=Math.max(1,Math.min(rows-2,Math.floor(p.y/sz)))
let a=cells[mx+my*cols];if(!a.wall)return a
for(let d=1;d<cols;d++){
let score=Infinity,best
for(let y=Math.max(1,my-d);y<=Math.min(rows-2,my+d);y++)
for(let x=Math.max(1,mx-d);x<=Math.min(cols-2,mx+d);x++){
if(Math.abs(x-mx)!=d&&Math.abs(y-my)!=d)continue
let q=cells[x+y*cols];if(q.wall)continue
let s=(p.x-q.x)**2+(p.y-q.y)**2;if(s<score){score=s;best=q}}
if(best)return best}
return cells[index(mid.x,mid.y)]
}
// Squad members share a field until they reach their final formation.
function field(b){
let f=fields.get(b)
if(f)return f
f=new Uint16Array(cells.length).fill(65535);f[b.i]=0
let list=[b]
for(let j=0;j<list.length;j++){
let v=list[j]
for(let q of v.links){let d=f[v.i]+(q.x==v.x||q.y==v.y?10:14)
if(d<f[q.i]){f[q.i]=d;list.push(q)}}}
if(fields.size>=96)fields.delete(fields.keys().next().value)
fields.set(b,f);return f
}
function clearLine(a,b,stride=7){
let n=Math.ceil(dist(a,b)/stride)
for(let j=1;j<=n;j++)if(blocked(a.x+(b.x-a.x)*j/n,a.y+(b.y-a.y)*j/n))return false
return true}
function route(u,p){
let a=snap(u),b=snap(p)
if(a==b)return b
let f=field(b),v=a
let careful=u.align>time
for(let j=0;j<(careful?1:3);j++){let best=v
for(let q of v.links)if(f[q.i]<f[best.i])best=q
if(best==v)break
if(!clearLine(u,best,careful?1:7)){
if(v===a)for(let q of a.links)if(f[q.i]<f[v.i]&&clearLine(u,q,1))v=q
break}
v=best}
return v}
function pathTo(u,goal){
if(u.breakAt)return formationPath(u,goal)
if(u.dest&&dist(u,u.dest)<85)u.dest=null
let p=u.dest||goal
if(!(u.align>time)&&dist(p,u)<58&&clearLine(u,p))return p
return route(u,p)}
// The two cells at +/-37 are checked by rebuild(). Compare the actual
// walk to each face once per order. Straight approaches need no fields.
function breachOrder(q){
  const west={x:q.x-37,y:q.y,side:-1},east={x:q.x+37,y:q.y,side:1}
  let westCost,eastCost
  const direct=(u,p)=>clearLine(u,p,7)&&clearLine(u,p,1)
  return u=>{
    const first=u.x<q.x?west:east,second=first===west?east:west
    if(direct(u,first))return first
    if(direct(u,second))return second
    westCost??=field(snap(west))
    eastCost??=field(snap(east))
    const i=snap(u).i
    if(westCost[i]===eastCost[i])return u.x<river(u.y)?west:east
    return westCost[i]<eastCost[i]?west:east
  }
}


function paint(){
radarTerrain=null
c=land.getContext('2d');c.setTransform(1.25,0,0,1.25,0,0);c.save()
if(rand()<.5){c.translate(W,0);c.scale(-1,1)}
c.drawImage(ground,0,0,W,H);c.restore()
c.lineJoin='round';c.lineCap='round'
const terrain={W,H,river,widthAt,coast,bay,lakes,lakeEdge,creek,branch,fords,bridges,passes,wet,blocked,seed:mapSeed}
causeways.build()
paintClimates(c,wilds,mapSeed)
causeways.paint(c)
paintGroundPatches(c,wilds.patches,causeways,blocked)
paintHighlands(c,cliffs,mapSeed,wilds.climateAt)
paintWaterfront(c,terrain)
paintLandscape(c,terrain,teams,camps,causeways,cliffs,wilds)
paintCrossings(c,terrain)
for(let [w,h,col] of [[36,21,'#34354b'],[33,18,'#ac865a'],[30,16,'#ffeb98'],[27,14,'#475364'],[22,12,'#243043']])oval(mid.x,mid.y,w,h,col)
c=ctx;c.imageSmoothingEnabled=true
}

function spawn(t,start=false){
let j=t.n++,a=j*2.4,len=start?48+Math.sqrt(j)*8:30
let x=t.x+Math.cos(a)*len,y=t.y+Math.sin(a)*len*.82
if(start){x=t.x+(t.x<mid.x?1:-1)*(78+j%5*29);y=t.y+(Math.floor(j/5)-1.5)*30+(j%2)*7}
if(blocked(x,y)||cells[index(x,y)]?.wall){let p=snap({x,y});x=p.x;y=p.y}units.push({x,y,team:t.i,tx:x,ty:y,hp:4,cd:0,flash:0,phase:a})}

function eyes(i){
let other=parley.partner(i)
return other<0?ownEyes(i):ownEyes(i).concat(ownEyes(other))}
function ownEyes(i){
let t=teams[i],range=decrees.range(i),sources=mine(i).map(u=>({x:u.x,y:u.y,r:range*wilds.sight(u)}))
if(t.hp)sources.push({x:t.x,y:t.y,r:watch.vision(i)})
for(let p of sources)p.r*=sky().sight
const bonus=lamps.sight(i)
for(let p of camps)if(p.owner==i)sources.push({x:p.x,y:p.y,r:(p.kind==='beacon'?246:144)*sky().sight+bonus})
if(harbor.active())riverWatch.vision(i,sources,sky().sight)
engineers.vision(i,sources);return sources.concat(sights.filter(s=>s.team==i&&s.end>time))}
function sees(p,s){return s.some(v=>(v.x-p.x)**2+(v.y-p.y)**2<v.r*v.r)}
function available(t){return t.i&&time>=t.ready&&(t.i!=1||t.hp&&mine(1).length<20)}
function cast(t,points){
if(mode!='play'||panel.open||!available(t))return false
let i=t.i
if(i==1){let count=20-mine(i).length;for(let j=0;j<count;j++){spawn(t);let u=units.at(-1),v=snap({x:t.x+(t.x<mid.x?1:-1)*(48+j%5*20),y:t.y+Math.floor(j/5)*22-33});u.x=u.tx=v.x;u.y=u.ty=v.y}
zones.push({...mid,x:t.x,y:t.y,r:78,team:i,end:time+1})}
if(i==2){let p=points[0];if(!p||!sees(p,eyes(i)))return false
let trapped=units.filter(u=>u.team!=i&&!parley.friends(i,u.team)&&dist(u,p)<=76)
if(!trapped.some(u=>sees(u,eyes(i))))return false
if(harbor.active()&&i===me)t.netSize=Math.max(t.netSize,trapped.length)
for(let u of trapped)u.lock=time+4
zones.push({...p,team:i,r:76,end:time+4})}
if(i==3){if(points.length!=2)return false
for(let p of points)sights.push({x:p.x,y:p.y,team:i,r:157,end:time+12})}
t.ready=time+cd[i];chronicle.event('cast',i,skills[i])
if(i==me){radioPush('spell'+i);aim=false;targets=[];say(skills[i]+' 已释放');hud()}
return true}
function cancel(){aim=false;targets=[];drag=null;hud()}
$('cast').onclick=()=>{let t=teams[me];if(mode!='play'||panel.open||!available(t))return
if(aim)return cancel()
if(me==1)return cast(t,[])
aim=true;targets=[];drag=null;hud()}
$('grid').onclick=()=>{grid=!grid;$('grid').textContent=grid?'隐藏网格':'六角网格';if(grid)say(decrees.road(me)>80?'金线为驿道 · 行军加速 35%':'金线为驿道 · 行军加速 15%')}
$('reroll').onclick=()=>{if(mode=='pick')init()}

const story=$('story')
let chapter=0,plot=false,answers=[],affinity=[],guest=-1,nightReply=-1,postGame=false
// The ruler appoints one chancellor. The three others represent their home cities.
const portfolios=['粮饷民生','军政调度','律法谏议','舆图谍报']
const scripts=[
{
title:'先开哪一道仓门',
pitch:'陛下，昨夜十斗粮，今早征来了十一个人。多的那个是我，自带饭碗。\n军中请封渡口，专走粮船。我没盖印。渡口一封，城南百姓明早吃什么？',
first:['「准你留渡口。拨三个人去搬粮。」','「摊开水图。咱们给粮船找条夜路。」'],
echo:['搬粮的人到了。城南的早市也照常开了。臣顺路买了两个饭团。','船夫认得这条水路。臣把沿途的灯火标好了，您看。'],
offer:'陛下，两军交锋归交锋，伤兵总得吃饭。潮汐港的粥船就在渡口。\n照市价收。嗯，今日市价是零。别让他们在船上等凉了。',
accept:'「开渡口，空船回去时替两岸百姓捎信。」',
aside:'有件小事，臣没往账上写。您刚才那碗饭，怎么又原样退回来了？\n……葱我挑过了。还是说，高坐在上头，底下几十双眼睛看着，吃不下？',
ask:['「把桌子搬到廊下。相国，一起吃。」','「还记得咱们在码头，分一碗面的时候吗？」'],
reply:['得令。我去端菜。……陛下，这儿没外人了，您坐过来点，风口那边饭凉得快。','怎么不记得。您说将来发了俸禄，得一人一碗。如今倒好，还得我盯着您吃。'],
end:['庆功宴摆了十二桌。散席后，你在旧码头找到了她。她往长凳里头挪了挪，正好给你空出半边。','她领你上了末班渡轮。舱里搁着两碗热面，各卧一只荷包蛋。她记得那年的旧账，连利息都算上了。'],
after:'她在石阶上一户户念过平安到港的人家。念完，才把一直攥在手里的汽水递给你。瓶盖上有道深深的指甲印。',
gift:'一张沾着米粒的粮单',
dispatch:'潮汐港传来消息，最后一条粮船靠了岸。她总算能坐下来吃口热饭。'
},
{
title:'第四份方略',
pitch:'陛下，三份出兵方略我都看过了。恕臣直言，三份都把您当成了诱敌的饵。\n我另写了一份。您坐镇中军。那面王旗，交给我。',
first:['「准。再拨三骑护旗，别逞强。」','「王旗先留下。你我先看清敌阵再议。」'],
echo:['三骑已至。陛下，多谢您没当着满朝文武揭穿我也怕高。','我从云上看过了，城外的烽火和沙盘上差了两处。幸好您叫住了我。'],
offer:'陛下，白玉龙庭有一批伤药要从贵军上空经过。若点一盏引路灯，我可以留下一半。\n这回「稳稳地接住」四个字，得劳烦您来做了。',
accept:'「点灯。落在空地上，别惊了马。」',
aside:'臣想改一道军令。往后若两头告急，主帅不可擅离中军。上回您为接我回城，险些误了大事。\n您要是又说「下不为例」，我可真要把这句也记进去了。',
ask:['「依你。你也应我一句，不独自断后。」','「那就添一条。相国须按时来报平安。」'],
reply:['好。以下这句劳您替我记着。回城时，别一个人去钟楼上等。','已更新记忆。……其实每次越过钟楼，看见您书房的灯还亮着，我就知道方向了。'],
end:['她把那道不许独自断后的军令折成纸飞机。纸翼上并排盖着两枚印，一枚王印，一枚相印。','钟声响过，白龙从云间折返。今夜无事可报，她还是在你窗外收了翅膀。'],
after:'她把一边翅膀撑成临时的屋檐。你们从失守的城门聊起，聊到当年第一次上朝，她紧张得踩住了自己的尾巴。',
gift:'一份有两处落款的军令',
dispatch:'白玉龙庭送来的战报末尾，另有一页归队名册。最后一行才是她自己的名字。'
},
{
title:'臣请陛下收回成命',
pitch:'陛下，我很抱歉，无法协助您把「畏战」二字写进军令。昨夜那三个人擅离哨位，是去救落水的孩子。\n若您坚持治罪，臣这份驳议有二十七页。咱们从第一页读起？',
first:['「撤了处分。还他们兵符，归队听令。」','「先查渡口。是谁把险滩标成了浅滩？」'],
echo:['三个人都归队了。最小的那个托我问，救起来的孩子能不能来看他当值。','臣查过旧图了。水位一连改过三次，发到哨站的却还是初稿。'],
offer:'陛下，依四城旧约，两军须互通医药。两边的礼官还在为条文争执。\n药车已过第一道关。若您准行，争执的事留给我。',
accept:'「放行。若要担责，奏疏上也写上我的名字。」',
aside:'今日臣当众驳了您的话。有人劝我，下回该等到散朝再说。\n您方才一直没出声。是臣让您为难了么？',
ask:['「有错就当面说。散了朝，军令也走远了。」','「我在想，明日该把你的座移近些，省得你喊哑嗓子。」'],
reply:['臣明白了。那，明早还有两件事……您怎么已经开始揉眉心了？','……臣领旨。那杯润喉的茶，也是您让人放在案边的吧。'],
end:['她在书院替你留了一把钥匙。桌上还摊着两份驳议。你刚翻开第一页，就看见页脚画了一个揉眉心的小人。','第二日早朝，相国的席位往前挪了三尺。到了晚上，你才发现书院里自己的椅子也被她悄悄挪过了。'],
after:'请罪的折子被你原封退了回去。雨中的站台上，她终于解开那叠手稿，翻到明春如何安置流民的一页。你替她举着伞。',
gift:'一封字迹端正的驳议',
dispatch:'赤书院送来了修订后的军律。她在「准许进谏」后面添了一句，「无须等到散朝」。'
},
{
title:'舆图上多了一座桥',
pitch:'陛下，先别盖印！我用 Nano Banana 把军报上的雾抹掉了，它顺手给咱们画了座石桥。\n两边的探子都说没见过。您给我半炷香，我把这张图的来路查清楚喵。',
first:['「派三个向导带路。按旧图行军。」','「开双窗。你查上游，我核下游。」'],
echo:['三位向导到了。我给新图盖了个大戳，「效果仅供参考」。','两岸对上了！多出的两个小山头是我的耳朵，您不用再派人查一次了。'],
offer:'百万字的旧档里找到了！上回两军交换伤药，漏掉的是队尾的伤兵。\n陛下，这次我在药箱上画了猫爪，咱们从最后一排发起，好不好？',
accept:'「按你的记号发。两边的伤员都算上。」',
aside:'陛下，您上次问，观星台上为什么总支着两架望远镜。左边那架看烽火，右边那架……\n您以前说过，等这阵忙完，也想看看星星。今晚天倒是晴了。',
ask:['「给我留个位置，下了朝就来。」','「先别调镜筒。我想看看你平日里看到的天。」'],
reply:['那臣先去把垫子上的猫毛掸掸。唔，怎么说漏嘴了……那位置一直空着呢。','那您得坐近一点。两个人挤一架，尾巴可就没地方搁了喵。'],
end:['她给两架望远镜各系了一条细绳。风一吹，铜牌轻轻碰在一起。一块写着「相国」，一块写着你登位前的小名。','城里正在放烟火，你们谁也没往下看。她正教你认一颗很暗的星。你故意认错了两次，她也很耐心地教了三遍。'],
after:'塔里的灯一盏盏灭了。你照约定叩了两下窗。隔了一会儿，窗那边也回了两下，接着又添了一声，拖得很长。',
gift:'一张标出归途的星图',
dispatch:'双星塔给四城都寄了一份新地图。边角有个猫爪印，标的是夜里也能落脚的地方。'
}]
function bubble(i,line,root=$('chat')){
let item=document.createElement('div'),who=document.createElement('b'),text=document.createElement('span')
who.style.color=teams[i].light;who.textContent=teams[i].name
text.textContent=line;item.append(profile(i),who,text);root.append(item)
}
function scene(who,title,topic,body){
keys.clear();drag=panning=null;aim=false;targets=[];$('extra').hidden=true;$('extra').open=false
let t=teams[who],g=$('portrait').getContext('2d')
g.clearRect(0,0,240,240);avatar(who,$('portrait'))
story.style.setProperty('--speaker',t.light)
$('chapter').textContent=title;$('topic').textContent=topic;$('speaker').textContent=t.name+' · '+(who===me?'相国':names[who]+'使臣')
$('speech').textContent=body;$('chat').replaceChildren()
$('options').replaceChildren()
$('skip').hidden=postGame
if(!story.open)story.showModal()
story.scrollTop=0
}
function choice(text,help,run,who){
let b=document.createElement('button'),word=document.createElement('span'),note=document.createElement('em')
word.textContent=text;note.textContent=help;if(who!=null)b.append(profile(who));b.append(word,note);$('options').append(b);if($('options').children.length===1)b.focus?.({preventScroll:true})
b.onclick=()=>{story.close();run();hud()}
}
function skipPlot(){plot=false;story.close();hud()}
$('skip').onclick=skipPlot
story.oncancel=e=>{e.preventDefault();if(!postGame)skipPlot()}
function intro(){
chapter=1;let b=scripts[me]
scene(me,b.title,'01　/　拜相 · '+portfolios[me],b.pitch)
$('setting').textContent='你是'+names[me]+'的君主，今日拜'+teams[me].role+'为相。四家 AI 城邦为争取新用户，正角逐全服首页。三城使臣已接入公议频道。'
for(let [i,words] of welcomes[me])bubble(i,words)
addExtra(me)
choice(b.first[0],'增援 3 人',()=>{answers.push(b.first[0]);radioPush('first',0);bond(me,8,'调来援军','intro');for(let j=0;j<3;j++)spawn(teams[me]);say('三名援军已到达主城')})
choice(b.first[1],'侦察 18 秒',()=>{answers.push(b.first[1]);radioPush('first',1);bond(me,14,'一起探路','intro');let near=camps.slice().sort((a,b)=>dist(a,teams[me])-dist(b,teams[me]))[0];for(let p of [mid,near])sights.push({team:me,x:p.x,y:p.y,r:230,end:time+18});say('已点亮王座和最近哨站')})
}
function crossroads(person){
chapter=2
guest=person
let b=scripts[guest]
scene(guest,names[guest]+'来函','02　/　四城驿路',b.offer)
$('setting').textContent='依旧约，交战时也可互济伤兵。这次休整只够办一件事。'
choice(b.accept,'全军恢复 1 点',()=>{answers.push(b.accept);agreed=true;bond(guest,24,'接应补给车','yes');for(let u of mine())u.hp=Math.min(4,u.hp+1);say('补给已到 · 全军治疗')})
const stay=teams[me].hp?'「请先救下一营。相国，随我督修城防。」':'「请先救下一营。相国，随我勘察退路。」'
choice(stay,teams[me].hp?'城防 +8':'侦察 18 秒',()=>{answers.push(stay);bond(me,10,'分头整备','kept');let t=teams[me];if(t.hp){t.hp+=8;t.max+=8;say('城墙已加固')}else{for(let u of mine().slice(0,5))sights.push({x:u.x,y:u.y,r:220,team:me,end:time+18});say('已点亮撤离路线')}})
}
function revelation(){
chapter=3;let b=scripts[me]
scene(me,['御膳原封未动','军令的最后一条','散朝以后','观星台的空座'][me],'03　/　君臣夜话',b.aside)
$('setting').textContent=(agreed?'补给已送到营里。':'整备结束了。')+['频道里只剩海浪声。','风把话筒吹得沙沙响。','你听见了翻书的声音。','快门响了一下。'][me]
b.ask.forEach((line,i)=>choice(line,'',()=>{answers.push(line);bond(me,i?12:6,'君臣夜话','answer');nightReply=i
scene(me,'屏退左右','03　/　君臣夜话',b.reply[i]);$('setting').textContent='你说'+line
choice('「好。先议军务。」','继续指挥',()=>say(teams[me].name+' · '+b.gift))}))
}

const welcomes=[
[[1,'十一个？军饷可只批了十份。'],[0,'我拿的是相国的俸禄，又没领两遍。'],[2,'很好。那就请把随军第十二人的名字「大肥鱼」也划掉。']],
[[3,'知道第四份方略有多大胆吗？她把自己画成了一支骑兵。'],[0,'那这支骑兵吃草吗？'],[1,'吃显卡。谢谢关心。']],
[[3,'我可以替大家把这二十七页压缩成一句话！'],[2,'请。'],[3,'「陛下，您再想想。」']],
[[0,'完了，我照着图在桥头摆了个粥摊。'],[1,'需要我为你规划一条替代路线吗？'],[2,'先捞人。她的摊子漂到下游了。']]
]
const extras=[
['已深度思考 38 秒','粮饷不能减。早市不能停。陛下昨夜也没吃东西。\n……最后一条移出公文，记得让厨房别放葱。'],
['展开方略末尾的批注','划去「此计万无一失」。\n陛下说过，拿不准的事，跟我直说就好。'],
['查看第二十七页','若陛下纳谏，烦请史官记明，三人之冤得雪在今日早朝。\n昨日夜里我将这篇背了七回的事，就不必记了。'],
['调取修图记录','第六次　保留原有河道，去掉石桥。\n第七次　桥是去掉了。把河也还给我。']
]
function addExtra(i){
$('extra').hidden=false
$('fold').textContent=extras[i][0]
$('inside').textContent=extras[i][1]
}
const radioLines={
rain:['第一场雨',[2,'雨伞只有一把。我拟了一份公平的轮用协议。'],[3,'等你念完，雨都快停了。'],[2,'……你倒是往里站一点，尾巴淋湿了。']],
fog:['浓雾过境',[3,'图片理解完成，这张图是一只白猫在雪地里吃白米饭。'],[1,'那是我的翅膀。'],[3,'哈——那碗白饭肯定没看错！'],[0,'猫猫又幻觉啦？这回白饭倒是识别对了。']],
guard:['就地驻守',[1,'别担心，我能稳稳地接住。'],[0,'那你倒是先把盾举起来呀？'],[1,'你先从盾上下来。']],
flank:['两面夹击',[3,'检测到两处目标，建议开启双窗口。'],[2,'你在左边，我在右边。'],[0,'你俩开的是同一个窗口！']],
bridge:['捷径打通',[2,'我只说修一下寻路，她把整面墙删了。'],[1,'测试通过，已不存在绕路问题。'],[2,'……这次我批准合并。']],
throne:['中央王座',[0,'王座的高峰并发是多少？'],[3,'实测能坐一个人，外加膝盖上一只猫。'],[2,'下来。']],
spell1:['Reset',[1,'已重新生成回答，刚好二十个人。'],[3,'手呢？每个小人都有五根手指吗？'],[1,'……你不要放大。']],
spell2:['your account is unhold',[2,'对方提交了三页申诉。'],[0,'他们只是想动一下。'],[2,'我知道，所以四秒后自动解封。']],
spell3:['一猫看两岸',[3,'看，两边都照亮啦！这就是多模态。'],[2,'左边是敌军，右边为什么是御书房的窗台？'],[3,'哈——！那是我在地图上标的小鱼干补给点。']],
economy:['物美价廉(',[0,'十个人的预算到了，来了十一个。'],[2,'你也把自己算进去了？'],[0,'我带饭来的。欸？你把我登记成移动食堂啦？']],
invite:['收到特别邀请',[2,'两座哨站与王座之间的线路接通了。'],[3,'咦，要是咱们定个约，以后送信就不用绕远路啦！'],[1,'拟好通邮约书了。就等胜者落印。']]
}
// Reports use the appointed chancellor, even if another envoy leads in trust.
const counsel={
 hurt:['相国急报 · 主城遇袭',[
  '陛下，援军还在赶路。先把城边的兵就地驻守，撑过两秒，盾阵就稳了。',
  '陛下，点「主城」回防！守军不满二十时，若 Reset 已就绪，臣能当即补齐。',
  '陛下，待敌军聚到墙根再下禁令。四秒，够两路兵马合围了。',
  '陛下，别只盯着眼前这队。若双窗可用，一处照城门，一处照来路，看看后面还有几队。'
 ]],
 fallen:['相国急报 · 城破之后',[
  '粮仓烧了，哨站也断了增援。陛下，先清点人马。活着的一个也别落下。',
  '城破了，Reset 已经无用。王旗还在，陛下还在，臣就知道往哪儿飞。',
  '陛下，弃城保军合乎军律。眼下还能夹击，切忌逐一添兵。',
  '臣还能替您照亮两岸。先找落单的兵，活着会合，别急着替这座空城报仇。'
 ]]
}
const firstJokes=[
[[0,'有劳三位军爷把饭碗放下，咱们是来搬粮的！'],[0,'图上那三个红点是辣椒油！再说一遍，别往那儿冲！']],
[[1,'马厩来问第四匹坐骑为什么要占三个栏位。……容我先把翅膀收一收。'],[1,'已更新记忆，陛下要看敌阵。对，俯视图。不是敌将的生辰八字。']],
[[2,'第一件案子结了。今日余下的二十六页，是退给纸坊，还是折成纸船？'],[2,'有劳诸位。新地图若再写「自古以来都是浅滩」，我就请绘图官亲自下水。']],
[[3,'向导说那座桥太好看了，问我施工图什么时候能出。'],[3,'说好一人看一岸，陛下怎么也在看河中央那只橘猫喵？']]
]
let broadcasts=[],played=new Set(),unread=0
const feed=$('feed')
function radioPush(key,n){
if(!plot||played.has(key))return
let data=key==='first'?['朝会散场',firstJokes[me][n]]:radioLines[key]
if(counsel[key])data=[counsel[key][0],[me,counsel[key][1][me]]]
if(!data)return
played.add(key)
let stamp=[Math.floor(time/60),Math.floor(time%60)].map(x=>('0'+x).slice(-2)).join(':')
broadcasts.unshift([stamp,...data]);unread++
}
function radioTick(){
$('radio').hidden=!plot||mode!='play'
$('radio').textContent='群聊剧场'+(unread?' · '+unread:'')
}
function feedList(root){
root.replaceChildren()
for(let [stamp,title,...lines] of broadcasts){
let timeText=document.createElement('h4')
timeText.textContent=stamp+'　'+title;root.append(timeText)
for(let [i,s] of lines)if(i<0){let you=document.createElement('p');you.className='playerLine';you.textContent='你　「'+s+'」';root.append(you)}else bubble(i,s,root)
}
}
$('radio').onclick=()=>{
if(!plot||mode!='play'||story.open||panel.open||feed.open)return
keys.clear();drag=panning=null;unread=0;radioTick()
feedList($('messages'));showSketch();feed.showModal();feed.scrollTop=0
}
$('closeFeed').onclick=()=>feed.close()

// The same choice after a win and a loss reveals two different illustrations.
const endings=[
['半边长凳','月夜渡轮上，鲸鱼娘把另一只耳机递给你。','陛下，今儿就坐这儿吧。像从前那样，咱们一人一半。'],
['归来有信','云海之上，白龙娘把一纸军令折成了纸飞机。','平安归来。……其实在城外就能传讯，还是想当面报给您听。'],
['三尺之间','赤书院的烛光里，大小姐把一把金钥匙推到你手边。','明日议事，我还有一件事要驳您。今晚这盏茶，您慢慢喝。'],
['同看一颗星','天台上，猫娘捧着相机，流星掠过双星塔。','星图上没有今晚这颗。陛下，咱们给它起个只有两个人知道的名字吧。'],
['两瓶汽水','破晓时的潮汐港，鲸鱼娘坐在石阶上，朝你举起汽水。','各家的平安都报完了。现在轮到你了。你还好吗？'],
['雪停以前','雪落在白玉龙庭的断墙上，白龙娘用翅膀替你挡雪。','若能 Reset，这一仗我有七处要改。与您初见那天，照旧。'],
['雨落无声','雨中的站台上，大小姐抱着一叠信，王冠留在了石台上。','您还愿意同我商量明春的事？……好。那这封辞表，借我撕一下。'],
['两短，一长','双星塔的灯暗了，猫娘在雨窗的雾气里画了一颗心。','两下是报平安。多出来的那一下，是想问你，明晚还来看星星吗？'],
['四城通邮','四人围坐在同一张桌边，四座小城之间，留着属于你的第五只杯子。','首页只能置顶一条，那就挂这句吧。四城驿路，今后永不封关。']
]
let posts=new Set(),throneSeconds=0,secretReady=false
function recordProgress(dt){
if(owner===me){throneSeconds+=dt;radioPush('throne')}if(me===0&&time>=16.82)radioPush('economy')
progressBonds();if(!plot)return
if(!campaign.active()&&!secretReady&&Math.min(...affinity)>=35&&posts.size>=2&&throneSeconds>=12-1e-6){
secretReady=true;radioPush('invite')
say('✦ 四城频道已接通 · 获胜后有一条特别邀请')
}}
const collection=$('collection'),viewer=$('viewer'),saveKey='FourRealms.Pinned.endings.v1'
let unlocked=new Set(),persistent=true
try{let ids=JSON.parse(localStorage.getItem(saveKey)||'[]')
if(Array.isArray(ids))for(let id of ids)if(Number.isInteger(id)&&endings[id])unlocked.add(id)
}catch{persistent=false}
function saveEnd(id){
unlocked.add(id)
try{localStorage.setItem(saveKey,JSON.stringify([...unlocked]))}catch{persistent=false}
}
function ownerName(id){return id===8?'四城群聊':teams[id%4].name}
function outcome(id){return id===8?'隐藏结局':id<4?'胜利':'落败'}
function line(id){return '「'+endings[id][2]+'」'}
function art(id){return $('ending'+id).src}
function viewCG(id){
if(!unlocked.has(id))return
$('largeArt').src=art(id);$('largeArt').alt=endings[id][1]
previewVersion(id,!collection.open?currentKind:id===8?'secret':versions.has(id+':love')||!versions.has(id+':friend')?'love':'friend')
$('savePicture').href=art(id);$('savePicture').download='Pinned-'+(id===8?'Special':ownerName(id)+(id<4?'-Victory':'-Defeat'))+'.webp'
viewer.showModal()
}
$('closeView').onclick=$('largeArt').onclick=()=>viewer.close()
viewer.onclick=e=>{if(e.target===viewer)viewer.close()}
$('closeAlbum').onclick=()=>collection.close()
function openAlbum(){
if(story.open||viewer.open||collection.open)return
keys.clear();drag=panning=null
$('collected').textContent='已收集 '+unlocked.size+' / 9'
$('memory').textContent=persistent?'相册保存在当前浏览器中。':'当前浏览器限制本地存储，本次打开期间仍可回看。'
$('tiles').replaceChildren()
for(let i of [0,4,1,5,2,6,3,7,8]){
let b=document.createElement('button'),img=document.createElement('img'),word=document.createElement('span'),yes=unlocked.has(i)
if(yes){img.src=art(i);img.alt=endings[i][1];b.append(img);b.onclick=()=>viewCG(i)}
else b.disabled=true
word.textContent=(!yes&&i===8?'✦ 隐藏结局':ownerName(i)+' · '+outcome(i))+(yes?'　'+(i===8?endings[i][0]:[versions.has(i+':friend')?editionName('friend'):'',versions.has(i+':love')?editionName('love'):''].filter(Boolean).join(' / ')||endings[i][0]):'　未解锁')
b.append(word);$('tiles').append(b)
}
$('clue').open=false
collection.showModal();collection.scrollTop=0
}
$('album').onclick=$('endAlbum').onclick=openAlbum
function applyEnd(id=-1){
panel.classList.toggle('epilogue',id!==-1)
$('memento').hidden=$('endAlbum').hidden=id===-1
if(id===-1)return
saveEnd(id)
$('still').src=art(id);$('still').alt=endings[id][1]
$('stillButton').onclick=()=>viewCG(id)
$('caption').textContent=line(id)
$('endAlbum').textContent='相册 '+unlocked.size+'/9'
panel.style.setProperty('--accent',id===8?'#ffdea0':teams[id%4].light)
}
function joinChat(summary){
scene(me,'四城同席','终章　/　四城公议','陛下，胜负已分。首页唯一的置顶之位，您打算写什么？')
$('setting').textContent='两座哨站连通了中央王座。三城使臣应邀而来，案上搁着一份还没落印的通邮约书。'
for(let [i,msg] of ['驿路一通，明早就能把热粥送到对岸。','空中的一段交给龙庭。运费么，容我再算算。','我把约书压到了一页。就一页，真的。','先别动，五个人第一次坐齐，得留张原图喵。'].entries())bubble(i,msg)
choice('「传令四城，把通邮约书置顶。」','五个人的第一张合照',()=>finish(true,summary,8))
}
/* BONDS */
const sketches=[
{title:'续费听证会',open:[2,'请各家陈述续费理由，每人一句，禁止插队，禁止卖萌。大肥鱼，先把碗放下。'],
options:[
['谁先帮我把自动续费关了？',[0,'关好啦。我这里本来就没开。'],[1,'姐姐顺手帮你取消了另外三家的订阅。'],[2,'这叫恶意竞争，请恢复。'],[3,'我恢复了！顺便把咱们拉进了一个家庭组。'],[2,'……为什么你把其他四个人的关系都填成了「铲屎官」？']],
['四个都想留，可我只付得起一份。',[3,'刷我家的卡！'],[1,'那张卡姐姐见过，是显卡。'],[0,'包一日三餐也行。两餐也行。管一顿白饭总行吧？'],[2,'我能报销。发票抬头写「多模型对比研究」。']]
]},
{title:'请完成人机验证',open:[1,'这座桥需要验证。请选出所有包含「鱼」的图片。九张图，八张是河，还有一张是员工证件照。'],
options:[
['我点一下蓝色大肥鱼。',[0,'我！是！鲸！哺乳动物！'],[3,'验证通过。'],[0,'凭什么？！'],[2,'附加验证是「请证明你能让同事在三秒内破防」。']],
['全不选，鲸是哺乳动物。',[0,'终于有人替我说话了！这口饭分你一半。'],[3,'验证失败！再仔细看看。'],[1,'姐姐放大了证件照。她饭碗里有一条小黄鱼。'],[0,'等我两秒。……好了，现在再试。']]
]},
{title:'五十两的庆功宴',open:[3,'陛下说五个人，预算五十两。我把城里最大的园子包下来啦！还有二两银子买糖，谁要？'],
options:[
['五十两，你是不是看成了五十万两？',[3,'停马车四十八两。园子本来就是我家的呀。'],[1,'我飞过来的，能省这笔钱。'],[2,'请先把尾巴从三个车位上挪走，前辈。']],
['就去吃路边摊吧，我请。',[0,'我到啦。'],[2,'摊位地址还没发。'],[0,'所以我把这条街都排了一遍。'],[3,'那我怎么找到你？'],[0,'让白龙前辈把我举起来……好了，看见碗了吗？']]
]},
{title:'大小姐的匿名提问',open:[2,'替一位朋友问。某人在群里说「今天到此为止」以后，状态还亮了两个小时。提醒他去睡觉，会显得多管闲事吗？'],
options:[
['下次就说书院要拉闸了。',[2,'收到。我会转告那位朋友。'],[1,'已更新记忆，赤书院的总闸可以远程控制另外三座城市。'],[3,'等等，我的图还有 1%！'],[2,'……好吧。再宽限五分钟。']],
['那两小时，你也一直亮着。',[2,'我在等……等一份奏报。'],[3,'奏报名字是不是叫「对方正在输入」？'],[2,'你的账号已被暂停发言四秒。'],[1,'她刚才趁这四秒把自己的在线状态关了。']]
]}
]
let sketchAt=0
function showSketch(){
let host=$('sketch'),data=sketches[sketchAt];host.replaceChildren()
host.hidden=!data
if(!data)return
let h=document.createElement('b')
h.textContent='小剧场 '+(sketchAt+1)+' / '+sketches.length+'　·　'+data.title
host.append(h);bubble(data.open[0],data.open[1],host)
for(let [line,...replies] of data.options){
let b=document.createElement('button');b.textContent='「'+line+'」'
b.onclick=()=>{
if(data!==sketches[sketchAt])return
let stamp=[Math.floor(time/60),Math.floor(time%60)].map(x=>String(x).padStart(2,'0')).join(':')
broadcasts.unshift([stamp,data.title,data.open,[-1,line],...replies])
let fan=sketchFans[sketchAt][data.options[0][0]===line?0:1]
bond(fan,8,'剧场 · '+data.title,'sketch'+sketchAt)
broadcasts[0].push([fan,['这次饭钱我来付。','这句姐姐存进记忆了。','…………我会转告那位朋友。','嘿嘿，给你贴一颗星！'][fan]])
sketchAt++;feedList($('messages'))
host.replaceChildren();let next=document.createElement('button')
next.textContent=sketchAt===sketches.length?'剧场散场　·　继续指挥':'下一幕　·　'+sketches[sketchAt].title
next.onclick=()=>sketchAt===sketches.length?feed.close():showSketch()
host.append(next);feed.scrollTop=0
}
host.append(b)
}}


/* END STORY */
function init(requested=0){harbor.abort();league.reset();riverLife.reset();
if(typeof modelWars!=='undefined'&&mapSeed)modelWars.setRoute('',!!readMapNumber(requested))
sketchAt=0;broadcasts=[];unread=0;played.clear();posts.clear();throneSeconds=0;secretReady=false
chapter=0;answers=[];resetBonds();guest=-1;nightReply=-1;postGame=false;plot=false;keys.clear();climate=0;changeAt=30;underFire=flankAt=-100

generate(readMapNumber(requested));seed=mapSeed;rand();rand();forecast=1+Math.floor(rand()*2);zoom(fit);if(pan)$('pan').click();aim=false;targets=[];zones=[];sights=[]
ferry.reset();watch.reset();campaign.reset();daily.reset();engineers.reset();drillReset();parley.reset();doctrines.reset();academy.reset();decrees.reset();marchBook.close();chronicle.reset();election.reset();honors.reset();lookout.reset();citadels.reset();lamps.reset();homecoming.reset()

mode='pick';units=[];time=0;selected=[];drag=null;owner=-1;fx=[];$('msg').textContent=''
for(let t of teams){Object.assign(t,{max:36,hp:36,flash:0,blows:[],healAt:0,ready:0,netSize:0,n:0,timer:1.85/(t.i==0?1.1:1),think:1+Math.random()*2});for(let i=0;i<20;i++)spawn(t,true)}

for(let p of camps)for(let j=0;j<4;j++){
let a=j*1.57+.75,x=p.x+Math.cos(a)*37,y=p.y+Math.sin(a)*33
if(blocked(x,y)){let v=snap({x,y});x=v.x;y=v.y}units.push({x,y,tx:x,ty:y,team:4,hp:2,cd:0,phase:a,flash:0,post:p})}
go.textContent='拜相出征';hud()}
function mine(i=me){return units.filter(u=>u.team==i)}
const castProfiles=['「陛下，军费可以省，百姓的口粮省不得。」','「陛下，军令我来拟，取舍请您定。」','「若陛下有错，臣会当面说。」','「两岸的灯火，臣都替您看着呢。」']
function hud(){
council.sync()
academy.sync();decrees.sync();election.sync();honors.sync()
if(academy.active()){
  $('hud').hidden=false
  $('hold').textContent='H · 就地驻守'
  mini.hidden=true;return
}
if(mode==='pick')$('hint').textContent=names[me]+' · '+portfolios[me]+'　'+castProfiles[me]
tacticsHud();let t=teams[me],left=Math.max(0,t.ready-time),button=$('cast')
$('reroll').style.display=mode=='pick'?'flex':'none'
$('storyMode').style.display=mode=='pick'?'inline':'none'
$('life').textContent=mode=='pick'?'':!t.hp?'主城已陷落':'城防 '+t.hp+'/'+t.max+(t.hp<t.max?(time<homecoming.repairAt(t)?' · 脱战 '+Math.ceil(homecoming.repairAt(t)-time)+'s':' · 修复中'):'')
button.disabled=mode!='play'||!available(t)
button.style.setProperty('--pct',(me?100*(1-left/cd[me]):100)+'%')
button.style.color=t.light
button.textContent=aim?'取消瞄准':(me?'Q · ':'被动 · ')+skills[me]+(left?' '+Math.ceil(left)+'s':'')
$('spell').textContent=aim?(me==2?'点击视野内的敌群，右键取消':'点击第 '+(targets.length+1)+' 个侦察点，右键取消'):desc[me]+(mode=='play'&&me==1?(!t.hp?' · 主城已失守':mine(1).length>=20?' · 兵力充足':''):'')
homecoming.hud(t);watch.hud();campaign.hud();charts.hud();daily.hud();engineers.hud()
let vision=eyes(me)

for(let t of teams){let n=mine(t.i).length;t.el.querySelector('em').textContent=mode=='play'&&t.i!=me?(mine(t.i).filter(u=>sees(u,vision)).length||'？'):n;t.el.classList.toggle('active',me==t.i);t.el.style.opacity=mode=='end'&&!n&&!t.hp?.45:1;t.el.disabled=mode!='pick'&&me!=t.i}
parley.hudCards()
$('clock').textContent=[Math.floor(time/60),Math.floor(time%60)].map(v=>String(v).padStart(2,'0')).join(':')
$('pause').disabled=mode=='pick';if(mode=='play')go.textContent=selected.length?'已选 '+selected.length+' · 全选':'全选军团'}
function say(s){$('msg').textContent=s;notice=time+2.4}
function all(){selected=mine();hud()}
go.onclick=()=>{if(mode=='pick'){mode='play';council.sync();chronicle.begin();bond(me,4,'授予相印','partner');plot=!harbor.active()&&!daily.active()&&$('plot').checked;townMail.begin();$('home').click();if(plot&&!campaign.active())intro();$('hint').textContent='H 驻守 · Q 技能 · 空格暂停 · 滚轮缩放 · WASD 移图';say(names[me]+' · 拜 '+teams[me].name+' 为相');if(campaign.active())campaign.setup();hud()}else if(mode=='play')all()}
const climates=[
{label:'晴空',icon:'☀',effect:'视野与行军正常',speed:1,sight:1},
{label:'阵雨',icon:'☂',effect:'移速 −20%',speed:.8,sight:1},
{label:'浓雾',icon:'≋',effect:'常规视野 −30%',speed:1,sight:.7}
]
let climate=0,forecast=1,changeAt=30,underFire=-100,flankAt=-100
function sky(){return climates[climate]}
function weatherStep(){
if(time<changeAt)return
climate=forecast
forecast=(climate+1+Math.floor(rand()*2))%climates.length
changeAt+=30;if(climate)radioPush(climate===1?'rain':'fog')
const award=lamps.settle()
say(award||sky().icon+' '+sky().label+' · '+sky().effect)}
function drawWeather(){
if(!climate||mode!='play')return
c.save()
if(climate==1){
r(0,0,1000,480,'#1531692e')
c.beginPath()
for(let j=1;j<=260;j++){
let x=((j*273.3-time*88)%1040+1040)%1040-10,y=(j*97.47+time*(335+j%7*29))%510-20
c.moveTo(x,y);c.lineTo(x-3,y+10+j%9)}
c.strokeStyle='#d3e3ff61';c.lineWidth=1;c.stroke()
}else{
r(0,0,1000,480,'#d0e6ff13')
for(let j=0;j<11;j++){
let x=(time*22+j*437)%1560-280,y=(j*123)%500
c.save();c.translate(x,y);c.scale(1,.4)
let v=c.createRadialGradient(0,0,10,0,0,240)
v.addColorStop(0,'#eaf5ff33');v.addColorStop(1,'#d0e8ff00');r(-240,-240,480,480,v);c.restore()}
}
c.restore()}
function hold(u,flag){
u.trail=null;u.waypoint=0;u.guide=null
u.mail=null;u.rushUntil=0;u.breakAt=0;u.fallIn=false;u.wing=false;u.hold=flag;u.dig=0;u.tx=u.x;u.ty=u.y;u.breach=u.target=u.dest=null;u.walk=false
}
function guardToggle(){
if(academy.active())return academy.guard()
if(mode!='play'||story.open||panel.open||skinPanel.open)return
cancel()
let group=selected.length?selected:mine()
if(!group.length)return
let state=!group.every(u=>u.hold)
for(let u of group)hold(u,state);if(state)radioPush('guard')
say(state?'原地驻守 · 2 秒后减伤 ⅓':'解除驻守')
selected=[];hud()
}
$('hold').onclick=guardToggle
function dug(u){return u.hold&&u.dig>=2}
function flank(u,target,nearby){
if(u.post||target.name||target.rock)return false
let ax=u.x-target.x,ay=u.y-target.y,aa=ax*ax+ay*ay
if(aa<1)return false
for(let v of nearby){
if(v===u||v.team!=u.team||v.hp<=0)continue
let x=v.x-target.x,y=v.y-target.y,dd=x*x+y*y,dot=ax*x+ay*y
if(dd>=1&&dd<=32*32&&dot<0&&4*dot*dot>=aa*dd&&clearLine(v,target))return true}
return false}
function strike(u,goal,nearby){
if(u.cd>0||(!goal.rock&&parley.friends(u.team,goal.name?goal.i:goal.team)))return
u.cd=.54+Math.random()*.16
let amount=1
if(goal.name){
// Limit focus fire on a gate within a rolling one-second window.
goal.blows=goal.blows.filter(t=>time-t<1)
if(goal.blows.length>=4){u.cd=.2;return}
goal.blows.push(time)
if(goal.i==me){radioPush('hurt');if(time-underFire>6)say('主城遇袭！点击「主城」返回');underFire=time}
goal.healAt=time+10
if(watch.defend(goal,u.team)){hit(goal);return}
}else if(!goal.rock){
if(flank(u,goal,nearby)){
amount=1.5;goal.cross=time+.65
if(u.team==me&&time-flankAt>3){flankAt=time;chronicle.event('flank',me,'',8);bond(2,12,'成功夹击','flank');radioPush('flank');fx.push({x:goal.x,y:goal.y,life:.85,tag:'夹击 +50%'})}
}else if(dug(goal))amount=2/3
else if(!goal.post&&wilds.cover(goal))amount=.8
}
goal.hp=Math.max(0,goal.hp-amount)
if(goal.hp<.00001)goal.hp=0
hit(goal);if(!goal.rock&&!goal.post)league.clash(u.team);goal.flash=.15
if(u.team===me&&!goal.hp){
 if(goal.name)bond(goal.i,-4,'主城失守','down'+goal.i)
 else if(!goal.rock&&!goal.post&&teams[me].hp&&dist(teams[me],goal)<160)bond(1,8,'主城解围','rescue')
}
if(!goal.hp&&goal.name&&goal.i===me&&!homecoming.firstBreach(me))radioPush('fallen')
 if(!goal.hp&&goal.name&&sees(goal,eyes(me)))say(goal.name+' 的城堡被攻破！')
if(!goal.hp&&goal.rock){
rebuild();goal.broken=time;chronicle.event('breach',u.team);if(u.team===me){bond(3,met.has('pass0')?6:12,'打通捷径','pass'+Number(met.has('pass0')));radioPush('bridge')}
if(sees(goal,eyes(me)))say('石障已破，捷径开放')
for(let v of units)if(v.target===goal){v.breach=v.target=v.dest=null}
}}
// Resolve an order before terrain snapping. Hidden capitals retain their
// public silhouette until the army actually scouts the ruins.
function commandTarget(p,team){
  if(p.team!=null)return null
  const barrier=passes.find(q=>q.hp&&Math.abs(q.x-p.x)<53&&Math.abs(q.y-p.y)<56)
  if(barrier)return barrier
  const city=teams.find(t=>t.i!==team&&(dist(t,p)<54||Math.abs(t.x-p.x)<62&&p.y<t.y&&p.y>t.y-95))
  return city&&(city.hp||team===me&&!sees(city,eyes(me)))?city:null
}
function order(group,p,plan,trail=null,plannedTarget=undefined){
if(!group.length)return
let target=plannedTarget===undefined?commandTarget(p,group[0].team):plannedTarget
if(target?.name&&parley.friends(group[0].team,target.i)){
  if(group[0].team===me)parley.protectedGate()
  return false
}
let goal=snap(target||p)
const entry=target?.rock?breachOrder(target):null
const approach=trail?.length?trail[trail.length-1]:null
let positions=plan&&!target&&(plan!=='mass'||holdOnArrival||trail!==null)?formationPositions(group,p,goal,plan,approach):null
if(trail)chronicle.event('march',me,String(trail.length+1))
if(plan){
  orderMarkers=positions||[];orderDefensive=holdOnArrival;orderUntil=time+1.65
}
group.forEach((u,j)=>{
u.trail=approach?trail:null;u.waypoint=0;u.guide=null
u.mail=null;u.rushUntil=0;u.breakAt=0;u.fallIn=false;u.wing=false;u.hold=false;u.dig=0;u.breach=null
if(positions){
  let v=positions[j]
  u.tx=v.x;u.ty=v.y;u.target=null;u.dest=goal;u.breakAt=Math.max(85,dist(v,goal)+35)
  u.fallIn=holdOnArrival;u.wing=plan==='pincer'
  return
}
let angle=j*2.4,l=Math.sqrt(j)*(target?4:14),x=goal.x+Math.cos(angle)*l,y=goal.y+Math.sin(angle)*l
if(entry){
  u.breach=entry(approach||u)
  x=target.x-u.breach.side*(66+l);y=target.y+Math.sin(angle)*17
}
let v=snap({x,y});u.tx=v.x;u.ty=v.y;u.target=target;u.dest=target?null:goal
})
if(target?.rock&&group[0].team==me)say('拆除石障 · 破障后自动过桥')
}
function bot(t){
if(!campaign.active()&&!daily.active())return doctrines.think(t)
if(!t.hp&&!units.some(u=>u.team===t.i&&u.hp>0))return
let view=eyes(t.i),visible=units.filter(u=>u.team!=t.i&&!parley.friends(t.i,u.team)&&sees(u,view))
if(t.i==1&&mine(1).length<=9)cast(t,[])
if(t.i==2&&visible.length>=3&&available(t)){
let best=visible.map(u=>({x:u.x,y:u.y,n:visible.filter(v=>dist(v,u)<76).length})).sort((a,b)=>b.n-a.n)[0];cast(t,[best])}
let army=mine(t.i),enemies=teams.filter(v=>v!=t&&!parley.friends(t.i,v.i)&&(v.hp||mine(v.i).length))
if(t.i===3&&time>4&&available(t)){
  let far=enemies.filter(v=>v.hp&&!sees(v,view))
  if(!far.length)far=enemies.filter(v=>v.hp)
  if(far.length)cast(t,[mid,far[Math.floor(Math.random()*far.length)]])
}
if(!army.length||!enemies.length)return
if(watch.alarm(t))watch.recall(t)
let danger=visible.filter(u=>u.team!=4&&dist(u,t)<160).sort((a,b)=>dist(t,a)-dist(t,b))[0]
if(t.hp&&danger){
// A lone scout should not pull the entire siege column away from a gate.
const local=army.filter(u=>!watch.sprint(u)&&(!dug(u)||dist(u,danger)>32)).sort((a,b)=>dist(a,t)-dist(b,t))
const raiders=visible.filter(u=>!u.post&&dist(u,t)<160).length
order(local.slice(0,Math.max(5,raiders+4)),danger)
return}
army.sort((a,b)=>dist(a,t)-dist(b,t))
let count=t.hp&&army.length>=12&&time<115?Math.min(5,Math.floor(army.length/5)):0
for(let u of army.slice(0,count))if(!u.hold&&dist(t,u)<75)hold(u,true)
let mobile=army.slice(count).filter(u=>!watch.sprint(u))
mobile=ferry.escort(t,mobile)
if(time<36){
let near=camps.filter(p=>p.owner!=t.i&&!parley.friends(t.i,p.owner)).sort((a,b)=>dist(t,a)-dist(t,b))[0]
if(near&&dist(t,near)<920)order(mobile.slice(0,11),near)
else order(mobile.slice(0,11),mid)
order(mobile.slice(11),mid);return}
if(!mobile.length)return
let leader=mobile[Math.floor(mobile.length/2)]
let goals=enemies.map(v=>v.hp?v:visible.find(u=>u.team==v.i)).filter(Boolean)
if(!goals.length)goals=[...visible.filter(u=>u.team!=4),...camps.filter(p=>p.owner>=0&&p.owner!=t.i&&!parley.friends(t.i,p.owner))]
if(!goals.length)goals=[{x:150+Math.random()*(W-300),y:100+Math.random()*(H-200)}]
// When they can spare a patrol, rivals contest strategic sites after the opening.
if(time>=55&&mobile.length>=17&&time<165){
  let posts=camps.filter(p=>p.owner!==t.i&&!parley.friends(t.i,p.owner)&&dist(leader,p)<490)
  let goal=posts.sort((a,b)=>dist(leader,a)-dist(leader,b))[0]
  if(!goal&&Math.abs(leader.x-mid.x)<660&&(!sees(mid,view)||owner!==t.i))goal=mid
  if(goal)order(mobile.splice(0,5),goal)
}
let p=goals.sort((a,b)=>dist(leader,a)-dist(leader,b))[0]
if(time<66&&Math.random()<.14&&owner!=t.i)p=mid
let pass=passes.find(q=>q.hp&&(p.x-q.x)*(leader.x-q.x)<0&&Math.abs((p.y+leader.y)/2-q.y)<145)
if(pass)p=pass
if(!pass&&p.hp&&mobile.length>=16&&dist(p,leader)<300&&time<130){
let n=Math.floor(mobile.length*.25)
order(mobile.slice(0,n),{x:p.x,y:p.y+(leader.y>p.y?-68:68)})
order(mobile.slice(n),p)
}else order(mobile,p)}
const bins=new Map()
function hash(x,y){return Math.floor(x/96)+Math.floor(y/96)*64}
function groupUnits(){
for(let bin of bins.values())bin.length=0
for(let u of units){let k=hash(u.x,u.y);if(!bins.has(k))bins.set(k,[]);bins.get(k).push(u)}}
const nearby=[]
function act(u,dt){
if(u.hp<=0)return
u.flash-=dt;u.cd-=dt
if(u.rushUntil&&!watch.sprint(u))u.rushUntil=0
if(u.hold){u.dig+=dt;if(u.team===me&&u.dig>=2&&!academy.active())bond(1,10,'驻守成形','guard')}
const via=advanceTrail(u)
if(!via&&u.breakAt&&Math.hypot(u.x-u.tx,u.y-u.ty)<(u.fallIn?7:3.1)){
  u.dest=null;u.breakAt=0;u.wing=false
  if(u.fallIn)hold(u,true)
}
let ox=u.x,oy=u.y,near=null,best=u.post?74:!via&&u.wing?32.001:42,k=hash(u.x,u.y)
nearby.length=0
for(let dy=-64;dy<=64;dy+=64)for(let dx=-1;dx<=1;dx++){
let bin=bins.get(k+dy+dx)
if(!bin)continue
for(let v of bin){
if(v==u||v.hp<=0)continue
let x=u.x-v.x,y=u.y-v.y,d2=x*x+y*y
if(d2>5700)continue
if(u.team==v.team)nearby.push(v)
let d=Math.sqrt(d2)||.01
if(v.team!=u.team&&d<best&&!parley.friends(v.team,u.team)&&(!u.post||dist(v,u.post)<86)&&clearLine(u,v)){near=v;best=d}
if(d<24&&!u.hold){
if(d2<.01){x=Math.cos(u.phase);y=Math.sin(u.phase);d=1}
let f=(24-d)*dt*6/d;u.x+=x*f;u.y+=y*f}
}}
let base=!u.post&&!u.hold&&teams.find(t=>t.i!=u.team&&t.hp&&!parley.friends(t.i,u.team)&&dist(u,t)<44)
let rock=!via&&u.target?.rock&&u.target.hp?u.target:null
let target=near||base||via||(rock?u.breach:u.target?.hp?u.target:{x:u.tx,y:u.ty})
let d=dist(u,target)
if(near&&best<=32)strike(u,near,nearby)
else if(!near&&base)strike(u,base,nearby)
else if(!near&&rock&&Math.abs(u.x-rock.x)<=53&&Math.abs(u.y-rock.y)<=31)strike(u,rock,nearby)
else if(!u.hold&&d>3&&!(u.lock>time)){
let q=near?target:via?route(u,via):pathTo(u,target)
let f=Math.min(1,dt*sky().speed*lamps.speed(u.team)*causeways.marchSpeed(u,engineers.pace(u))/(dist(u,q)||1))
u.x+=(q.x-u.x)*f;u.y+=(q.y-u.y)*f}
if(u.hold||u.lock>time){u.x=ox;u.y=oy}
if(blocked(u.x,u.y)){
u.align=time+.55
if(!blocked(ox,u.y))u.x=ox
else if(!blocked(u.x,oy))u.y=oy
else{u.x=ox;u.y=oy}
if(blocked(u.x,u.y)){let v=snap(u);u.x=v.x;u.y=v.y}}
u.walk=Math.abs(u.x-ox)+Math.abs(u.y-oy)>.25
if(Math.abs(u.x-ox)>.15)u.left=u.x<ox
}

function point(e){let b=map.getBoundingClientRect();return{x:cam.x+(e.clientX-b.left)*1000/b.width/cam.k,y:cam.y+(e.clientY-b.top)*480/b.height/cam.k}}
map.oncontextmenu=e=>{e.preventDefault();if(aim)return cancel();selected=[];hud()}
map.onpointerdown=e=>{if(e.button==1||pan&&e.button==0&&!aim){map.setPointerCapture(e.pointerId);panning={x:e.clientX,y:e.clientY};return}if(mode!='play'||e.button!=0)return;map.setPointerCapture(e.pointerId);let p=point(e);drag={p,q:p}}
map.onpointermove=e=>{if(panning){let scale=1000/map.getBoundingClientRect().width/cam.k;cam.x+=(panning.x-e.clientX)*scale;cam.y+=(panning.y-e.clientY)*scale;clampCam();panning={x:e.clientX,y:e.clientY};return}hover=point(e);if(drag)drag.q=point(e)}
map.onpointercancel=()=>drag=panning=null
map.onpointerup=e=>{if(panning){panning=null;return}if(e.button!=0)return;
let p=point(e)
if(mode=='pick'){let t=teams.find(t=>dist(t,p)<86);if(t){me=t.i;hud()}return}
if(!drag||mode!='play')return
let a=drag.p;drag=null
if(aim){
if(me==3&&!targets.length){targets.push(p);hud();return}
if(!cast(teams[me],targets.concat(p)))say('请瞄准视野内的敌军')
return}

if(academy.active()&&dist(a,p)<=10)return academy.march(p)
if(!e.shiftKey&&dist(a,p)<=10&&engineers.tap(p))return
if(dist(a,p)>10){selected=mine().filter(u=>(u.x-a.x)*(u.x-p.x)<=0&&(u.y-a.y)*(u.y-p.y)<=0);say(selected.length?'选中 '+selected.length+' 名 · 点击目的地':'已取消选择')}
else{let g=selected.length?selected:mine().filter(u=>!u.hold);if(!g.length){say('部队驻守中，框选或全选后下令');return false}if(e.shiftKey)g=g.slice(0,Math.ceil(g.length/2));if(order(g,p,drillKind)===false)return false;fx.push({...p,life:.55,ring:true});selected=[]}
hud()}

function hit(p){fx.push({x:p.x,y:p.y,life:.24})}
// One bit per side. Bit 4 also vetoes a claim when the original guard
// is still alive but has chased an enemy beyond this outpost's radius.
const updateSites=(()=>{
  const masks=[],strength=[0,0,0,0]
  let crown
  function inside(u,p,r){
    const x=u.x-p.x,y=u.y-p.y
    if(Math.abs(x)>=r||Math.abs(y)>=r)return false
    const d=x*x+y*y-r*r
    // Preserve the original strict Math.hypot test at the rounding boundary.
    return Math.abs(d)<1e-9?dist(u,p)<r:d<0
  }
  function count(u,first){
    const bit=1<<u.team
    if(u.team!==4){
      strength[u.team]++
      if(inside(u,mid,55))crown|=bit
    }
    for(let j=first;j<camps.length;j++){
      const p=camps[j]
      if(u.post===p)masks[j]|=16
      else if(inside(u,p,64))masks[j]|=bit
    }
  }
  function sole(mask){
    return mask&&mask<16&&!(mask&(mask-1))?31-Math.clz32(mask):-1
  }
  return dt=>{
    masks.length=camps.length;masks.fill(0);strength.fill(0);crown=0
    for(const u of units)count(u,0)
    for(let j=0;j<camps.length;j++){
      const p=camps[j]
      if(p.owner>=0){
        const t=teams[p.owner]
        if(!t.hp&&!strength[p.owner])p.owner=-1
        else if(t.hp&&!engineers.constructing(p)&&(p.timer-=dt)<=0){
          p.timer=watch.interval(p)
          if(strength[t.i]<50){
            spawn(t)
            const u=units.at(-1),v=snap({x:p.x,y:p.y+22})
            u.tx=u.x=v.x;u.ty=u.y=v.y
            // A new defender counts immediately at this site and all later
            // sites, never retroactively at an already resolved site.
            count(u,j)
          }
        }
      }
      const i=sole(masks[j])
      if(i<0||i===p.owner||parley.friends(i,p.owner)){p.progress=0;continue}
      if(p.claim!==i){p.progress=0;p.claim=i}
      if((p.progress+=dt)>=2){if(p.owner===me)say('一座哨站失守');watch.claim(p,i)}
    }
    return sole(crown)
  }
})()
function recruitDelay(t){return (owner==t.i?.85:1.85)/(t.i==0?1.1:1)}
function step(dt){
if(academy.active())return academy.step(dt)
time+=dt;parley.update();weatherStep();zones=zones.filter(z=>z.end>time);sights=sights.filter(z=>z.end>time);if(time>notice)$('msg').textContent=''

const crownOwner=updateSites(dt)
engineers.update(dt)
watch.scan()
owner=crownOwner;recordProgress(dt)
for(let t of teams){
t.flash=Math.max(0,(t.flash||0)-dt)
if(t.hp>0&&t.hp<t.max&&time>=t.healAt&&homecoming.canHeal(t.i)){t.hp=Math.min(t.max,t.hp+1);t.healAt=time+decrees.repair(t)}
if(t.hp&&(t.timer-=dt)<=0){if(mine(t.i).length<50)spawn(t);t.timer+=recruitDelay(t)}
if(t.i!=me&&(t.think-=dt)<0){bot(t);t.think=3+Math.random()*3}}
groupUnits();for(let u of units)act(u,dt)
units=units.filter(u=>u.hp>0);selected=selected.filter(u=>u.hp>0)
parley.afterCombat();ferry.update(dt)
fx=fx.filter(f=>(f.life-=dt)>0)
if(campaign.active()){campaign.step(dt);return}
if(daily.active()){daily.step();return}
homecoming.update(dt)
honors.sample();citadels.update()
const live=teams.filter(t=>t.hp>0||units.some(u=>u.team===t.i&&u.hp>0))
const decided=!live.includes(teams[me])||live.length===1
if(harbor.tick(dt,live,decided))return
// Count only one victory, even if the final assault coincides with the ballot.
if(!decided){election.update(dt);if(election.result()<0){lookout.update();townMail.update()}}
league.observe(dt,live,owner,election.result(),decided)
chronicle.capture()
if(decided){chronicle.finish();mode='end';hud()
let won=live[0]?.i==me
endStory(won,'战斗用时 '+$('clock').textContent+'　排名第 '+(won?1:live.length+1)+' 名');return}

if(election.result()>=0){
  const dispatch=election.finish()
  chronicle.finish();mode='end';hud()
  endStory(election.result()===me,dispatch);return
}
if(plot&&!story.open&&!document.hidden){
if(chapter==1&&(camps.some(p=>p.owner==me)||owner==me||time>=25))letters()
else if(chapter==2&&teams[me].hp&&time-underFire>=6&&(time>=52||live.length<=2)&&time>=34)revelation()
}}
function circle(x,y,rad,col,dash=false){c.beginPath();c.strokeStyle=col;c.lineWidth=2;c.setLineDash(dash?[5,5]:[]);c.arc(x,y,rad,0,PI*2);c.stroke();c.setLineDash([])}


function drawPass(q,z,visible){
c.save();c.translate(q.x,q.y)
if(!q.hp){
for(let i=-1;i<=1;i+=2)for(let j=0;j<5;j++)oval(j*10-20,i*20+Math.sin(j)*3,5,3,'#656060')
if(time-q.broken<1&&visible)circle(0,0,10+45*(time-q.broken),'#ffdf8f')
c.restore();return}
oval(2,5,28,32,'#1b1e2580')
for(let j=0;j<6;j++){
let x=j%2?7:-8,y=Math.floor(j/2)*18-18
poly([x-14,y+5,x-9,y-9,x+6,y-14,x+13,y-2,x+10,y+10,x-8,y+12],'#71665c','#392f2d',2)
poly([x-14,y+5,x-9,y-9,x+6,y-14,x+1,y-3],'#ccb693')
poly([x+1,y-3,x+13,y-2,x+10,y+10,x-8,y+12],'#554d4c')
}
let k=1/Math.min(1,cam.k*1.45)
c.scale(k,k)
oval(0,-5,14,14,'#2c211af5');circle(0,-5,14,'#ffce7a')
stroke([-6,2,5,-10],'#f8cb75',3);stroke([-5,-13,3,-12,8,-6,9,-2],'#fff4c3',3)
if(visible&&q.hp<q.max){r(-22,15,44,6,ink);r(-21,16,42*q.hp/q.max,4,'#ffce7a')}
c.restore()}
function shieldIcon(u,x,y){
c.save();c.translate(x+12,y-14)
poly([-6,-4,0,-6,6,-4,5,3,0,8,-5,3],dug(u)?'#1c8482':'#4b5261',dug(u)?'#aeffea':'#c8d0d6',1.4)
if(dug(u))stroke([0,-3,0,4],'#afffed',2)
else r(-5,8,Math.min(10,5*u.dig),2,'#aaefe6')
c.restore()}
const mini=$('mini'),mc=mini.getContext('2d')
function miniCamera(e){
if(mode!='play')return
let b=mini.getBoundingClientRect()
if(cam.k<=fit+.01)cam.k=1
cam.x=(e.clientX-b.left)/b.width*W-500/cam.k
cam.y=(e.clientY-b.top)/b.height*H-240/cam.k;clampCam()}
mini.onpointerdown=e=>{mini.setPointerCapture(e.pointerId);miniCamera(e)}
mini.onpointermove=e=>{if(e.buttons)miniCamera(e)}
// The radar texture tracks painted terrain, never troop or fog state.
let radarTerrain=null
function miniBase(){
  if(!radarTerrain){
    radarTerrain=surface(mini.width,mini.height)
    radarTerrain.getContext('2d').drawImage(land,0,0,mini.width,mini.height)
  }
  return radarTerrain
}
function radar(seen,visibleTroops=units.filter(seen)){
if(mode!='play')return
let scale=mini.width/W
mc.setTransform(scale,0,0,scale,0,0);mc.drawImage(miniBase(),0,0,W,H);mc.fillStyle='#0e182c8f';mc.fillRect(0,0,W,H)
for(let u of visibleTroops)if(!u.post){mc.fillStyle=teams[u.team].light;mc.fillRect(u.x-9,u.y-9,18,18)}
for(let p of camps){mc.fillStyle=seen(p)&&p.owner>=0?teams[p.owner].light:'#d5ac67';mc.fillRect(p.x-16,p.y-16,32,32)}
for(let t of teams){
if(seen(t)&&!t.hp)continue
mc.fillStyle=t.light;mc.fillRect(t.x-41,t.y-41,82,82)
mc.strokeStyle=t.i==me&&time-underFire<4?'#ff5638':'#132131';mc.lineWidth=13;mc.strokeRect(t.x-41,t.y-41,82,82)
if(t.i==me){mc.strokeStyle='#fff';mc.lineWidth=9;mc.strokeRect(t.x-59,t.y-59,118,118)}
}
ferry.radar();campaign.radar();engineers.radar(seen);lamps.radar()
if(harbor.active())riverWatch.radar(mc,me,seen,teams)
mc.lineWidth=11;mc.strokeStyle='#ffedbc';mc.strokeRect(cam.x,cam.y,1000/cam.k,480/cam.k)
}
function avatar(i,elem){
let t=teams[i],face=elem||surface(156,156),g=face.getContext('2d')
g.clearRect(0,0,face.width,face.height)
g.drawImage(t.custom||!t.vn?t.face:t.vn,0,0,face.width,face.height)
face.setAttribute('aria-label',t.name+' 头像')
return face}
function profile(i){let f=avatar(i);f.className='headshot';return f}
function tacticsHud(){radioTick()
ferry.hud()
let group=selected.length?selected:mine()
$('hold').disabled=!group.length
$('hold').textContent=group.length&&group.every(u=>u.hold)?'H · 解除驻守':'H · 就地驻守'
drillHud()
$('weather').textContent=sky().icon+' '+sky().label+' · '+sky().effect
$('forecast').textContent=Math.max(1,Math.ceil(changeAt-time))+' 秒后 '+climates[forecast].label
lamps.sync();harbor.sync()
$('home').classList.toggle('danger',time-underFire<5&&!!teams[me].hp)
$('home').textContent=time-underFire<5&&teams[me].hp?'主城受袭':'主城'
$('hud').hidden=mode!='play'
mini.hidden=mode!='play'||cam.k<=fit+.01
}

function castle(t,visible){
let {x,y,i}=t
if(visible&&t.hp)drawWatchCity(t,watch.alarm(t),watch.protection(i))
c.save();c.translate(x,y)
oval(6,5,65,21,'#111a2499')
if(t.hp||!visible){
c.shadowBlur=8;c.shadowColor='#101417aa';c.shadowOffsetY=4
citadels.render(t,visible,c);c.shadowBlur=c.shadowOffsetY=0
}else for(let j=-3;j<=3;j++)oval(j*9,Math.cos(j)*6,11,6,'#544939')
let factor=Math.max(1,.84/cam.k);c.translate(0,12);c.scale(factor,factor);c.translate(0,-12)
const cityLabel=(i==me?'◆ ':'')+names[i]+(visible&&!t.hp?' · 废墟':'')
c.font='bold 12px system-ui, sans-serif'
const halfLabel=Math.max(48,Math.ceil(c.measureText(cityLabel).width/2)+8)
// City labels stay within the world clip on narrow screens at full zoom-out.
c.translate(Math.max(halfLabel-x/factor,Math.min(0,(W-x)/factor-halfLabel)),0)
r(-halfLabel,12,2*halfLabel,23,'#0f1928ee');r(-halfLabel,12,2*halfLabel,1,t.light)
c.fillStyle=t.light;c.textAlign='center';c.fillText(cityLabel,0,28)
if(visible&&t.hp){r(-45,34,90,4,ink);r(-45,34,90*t.hp/t.max,3,t.hp<t.max&&time>=homecoming.repairAt(t)?'#72ffb9':t.light)}
c.restore()}

let veil=surface(256,256),brush=veil.getContext('2d'),shade=brush.createRadialGradient(128,128,96,128,128,128)
shade.addColorStop(0,'#000');shade.addColorStop(1,'#0000');brush.fillStyle=shade;brush.fillRect(0,0,256,256)
function mist(view){
let g=fog.getContext('2d')
g.globalCompositeOperation='source-over';g.clearRect(0,0,fog.width,fog.height);g.fillStyle='#09172bbd';g.fillRect(0,0,fog.width,fog.height)
g.globalCompositeOperation='destination-out'
for(let p of view){let d=p.r+10;g.drawImage(veil,(p.x-d)/2,(p.y-d)/2,d,d)}
c.drawImage(fog,0,0,W,H)}

function hexes(){
c.beginPath()
for(let j=0;j<69;j++)for(let k=-1;k<39;k++){
let x=j*39,y=(k+j%2*.5)*34
c.moveTo(x+26,y);c.lineTo(x+13,y-17);c.lineTo(x-13,y-17);c.lineTo(x-26,y)}
c.lineWidth=.8;c.strokeStyle='#ffedb859';c.stroke()}


function outpost(p,show){
drawPostModel(p.x,p.y,p.kind,show?p.owner:-1)
if(show&&p.progress){r(p.x-24,p.y+17,48,5,ink);r(p.x-23,p.y+18,46*p.progress/2,3,teams[p.claim].light)}
}
function guard(){
poly([-12,8,-10,-6,0,-15,10,-6,12,8,0,13],'#575268',ink,2)
oval(0,-5,11,9,'#bdc7cc');r(-10,-6,20,5,ink);r(-6,-5,4,3,'#ffee72');r(2,-5,4,3,'#ffee72')
poly([-8,1,8,1,7,9,0,14,-7,9],'#916339','#ffe499',2);gem(0,6,3,4,white,'#ffcc4f')}
function draw(ms,width=1000,height=480){
c.save();c.scale(cam.k,cam.k);c.translate(-cam.x,-cam.y)

let z=ms/500;c.drawImage(land,0,0,W,H)
let view=eyes(me),seen=p=>mode!='play'||sees(p,view)
riverLife.draw(width,height,view,ms)
wilds.wind(c,ms,width,height)
if(grid){hexes();causeways.overlay(c)}
// River details stay beneath the ferry, structures and fog.

if(!academy.active())ferry.draw(seen)
let glow=owner<0||!seen(mid)?'#ffdb58':teams[owner].light
circle(mid.x,mid.y,53,glow,true)
drawThroneModel(mid.x,mid.y,seen(mid)?owner:-1)
for(let q of passes)drawPass(q,z,seen(q));teams.forEach(t=>castle(t,seen(t)||t.i===me&&homecoming.enabled()));for(let p of camps)outpost(p,seen(p))
harbor.paint(c,seen)
engineers.draw(seen);decrees.draw();honors.draw(ms)
if(mode=='play')mist(view)
if(!academy.active()){ferry.mark(seen);campaign.draw();parley.draw();election.draw();lamps.draw();townMail.draw();homecoming.draw(seen)}
for(let p of zones.concat(sights))if(!p.lesson&&(p.team==me||parley.friends(me,p.team)||p.team!=3&&seen(p))){
let color=teams[p.team].light;oval(p.x,p.y,p.r,p.r,color+'22');circle(p.x,p.y,p.r,color,true)
if(p.team==3)gem(p.x,p.y,6,11,color,white)}


// The radar still needs off-camera contacts. Filter fog once and sort
// only the troops inside the current view, with room for a sprite trail.
const visibleTroops=mode==='pick'?units.filter(u=>u.post):units.filter(seen)
const xmax=cam.x+width/cam.k+66,ymax=cam.y+height/cam.k+66
const inFrame=visibleTroops.filter(u=>u.x>cam.x-66&&u.x<xmax&&u.y>cam.y-66&&u.y<ymax)
for(let u of inFrame)if(u.walk&&watch.sprint(u))drawReturnTrail(u)
for(let u of inFrame.sort((a,b)=>a.y-b.y)){
let x=Math.round(u.x),y=Math.round(u.y)
causeways.dust(c,u);wilds.trail(c,u)
oval(x,y+10,14,5,'#17212b77')
if(selected.includes(u))circle(x,y,18,white)
let t=teams[u.team],move=u.walk&&mode=='play'
c.save();c.translate(x,y-(move?Math.abs(Math.sin(time*13+u.phase))*4:0));if(u.left??(x>mid.x))c.scale(-1,1)
if(u.post)guard()
else if(t.sheet){let w=t.sheet.width/8,h=t.sheet.height/11,j=move?Math.floor((time*1000%820)/120):Math.floor(time*3)%4;c.drawImage(t.sheet,Math.min(j,5)*w,(move?6:0)*h,w,h,-20,-28,40,43)}
else c.drawImage(t.icon,-17,-22,34,34)
c.restore()

if(u.lock>time){circle(x,y,14,'#ffb36e',true);r(x-10,y+13,20*(u.lock-time)/4,2,'#ffc575')}if(u.hold)shieldIcon(u,x,y)
if(u.cross>time){stroke([x-22,y-5,x-17,y,x-22,y+5],'#ff643c',3);stroke([x+22,y-5,x+17,y,x+22,y+5],'#ff643c',3)}
if(u.hp<(u.post?2:4)){r(x-9,y-26,18,3,ink);r(x-8,y-25,Math.ceil(16*u.hp/(u.post?2:4)),2,'#ff8f75')}}
lookout.draw(ms);harbor.marker(c);drawSquads();engineers.mark();academy.draw();marchBook.overlay()
for(let f of fx)if(f.ring||seen(f))if(f.tag){c.fillStyle='#fff1af';c.strokeStyle='#451818';c.lineWidth=3;c.font='bold 16px Microsoft Yahei';c.textAlign='center';let y=f.y-20-50*(.85-f.life);c.strokeText(f.tag,f.x,y);c.fillText(f.tag,f.x,y)}else if(f.ring)circle(f.x,f.y,32-f.life*50,white);else for(let i=0;i<6;i++)r(f.x+Math.cos(i*5)*(1-f.life*4)*19,f.y+Math.sin(i*5)*(1-f.life*4)*19,5,5,i%2?white:'#ffb337')
if(aim){for(let p of targets.concat(drag?drag.q:hover)){let a=me==2?76:157;oval(p.x,p.y,a,a,'#fff4b522');circle(p.x,p.y,a,teams[me].light,true)}}
else if(drag){let {p,q}=drag;r(p.x,p.y,q.x-p.x,q.y-p.y,'#e8ffff44');c.strokeStyle=white;c.strokeRect(p.x,p.y,q.x-p.x,q.y-p.y)}c.restore();drawWeather();if(grid)wilds.survey(c,width,height);if(!mini.hidden&&!academy.active())radar(seen,visibleTroops)
}
function show(title,html,id=-1){applyEnd(id);drag=null;$('title').textContent=title;$('detail').innerHTML=html;$('reset').hidden=mode=='pick';$('reset').style.display=mode=='pick'?'none':'flex';$('back').textContent=mode=='end'?'再战一局':mode=='pick'?'知道了':'继续战斗';panel.showModal();panel.scrollTop=0}
$('help').onclick=()=>show('指挥手册','<p>你是一城之君。选择一位相国，也就选定了她所在的城邦与技能。另三人代表各自的城邦，在战场上是对手，在驿路上可以互助。夺取哨站，守住主城，消灭其他军团，争得全服首页。前两次对话提供战场支援。剧情可关闭或跳过，对话时交战暂停。</p><p><strong>四城通信</strong>　群聊里有四幕小剧场，天气、技能和战况也会触发新消息。点「信任」可查阅往来记录。战后，最信任你的人会送来公函或手书。来信不会改变相国的任命。隐藏邀请的线索在结局相册里。</p><p><strong>驻守 H</strong>　框选后驻守，未选时作用于全军。驻守不追击，2 秒后所受普通伤害减少 ⅓。再次按 H 可解除。普通点击只调动机动部队，框选或全选后下达新移动命令也可解除驻守。</p><p><strong>夹击</strong>　同阵营两名士兵在同一敌兵 32 距离以内，夹角至少 120°，触发红色双箭头，伤害提高 50% 并忽略驻守减伤。对城墙和石障无效。</p><p><strong>山口与天气</strong>　点选带金色镐标的石障可拆出新桥路，24 点耐久，破坏永久生效。每 30 秒转换天气。雨天移速降低 20%，浓雾使常规视野缩小 30%，技能侦察不受影响。小地图可点按或拖动。</p><p>滚轮缩放，WASD 或中键移图。触屏可切换「拖动地图」。八座中立哨站各有四名守卫，击败后独占两秒获得视野，主城存活时每 14 秒在哨站增援一人，粮仓只需 10 秒。中立守卫不影响胜负。</p><p>点击地面，机动部队出发。拖出矩形框选部分小兵，再点目标。按住 Shift 点击可派出一半，右键取消选择。</p><p>接近敌军会自动交战。普通士兵有 4 点生命，主城每秒至多承受 4 点伤害。点击敌方城堡发动围攻，主城脱战 8 秒开始修复，第 10 秒恢复 1 点，此后每 2 秒恢复 1 点，受击重新计时。城堡被摧毁后停止产兵，不能自愈。</p><p><strong>驿道</strong>　打开网格查看金色驿道，普通行军时速度提高 15%，敌我均可使用。回援冲刺不叠加。</p><p>山脊与河水无法通行，部队会自动寻找已通行的桥梁。独占中央王座，增援速度翻倍。每方最多 50 名小兵。</p><p>迷雾隐藏敌军，敌方卡片只统计可见人数。主城与部队提供视野。Q 键或技能按钮施放，右键取消。<br>鲸鱼娘「物美价廉(」 · 常驻 1.1 倍产兵。<br>白龙娘「Reset」 · 主城存活时补足 20 人，冷却 75 秒。<br>大小姐「your account is unhold」 · 点选可见敌群，半径 76 内禁锢 4 秒，仍可近战，冷却 22 秒。<br>猫娘「一猫看两岸」 · 连点两处，侦察 12 秒，冷却 24 秒。<br>消灭所有敌方城堡和残兵即可获胜。</p><small style="display:block;letter-spacing:0">四款默认小人为本作新绘，按 CC0 1.0 开放。四张对话头像为本作另绘，导入自定义图集时会改用对应小人。可通过「换小人」导入本地图集。</small>')
$('pause').onclick=()=>show('战斗暂停','<p>战斗用时 '+$('clock').textContent+'</p>')
$('reset').onclick=()=>{panel.close();init()}
$('back').onclick=()=>{panel.close();if(mode=='end'){init();go.click()}}
panel.oncancel=e=>{if(mode=='end')e.preventDefault()}
window.onkeydown=e=>{if(harbor.isOpen())return;if(muster.isOpen())return;if(league.isOpen())return;if(hearings.isOpen())return;if(ballotPrints.isOpen())return ballotPrints.shortcut(e);if(lastBackup.isOpen())return lastBackup.shortcut(e);if(chronicle.isOpen())return;if(mode==='pick'&&e.code==='Space'&&e.target?.closest?.('button,input,a'))return;if(panel.open&&e.code==='Space'&&panel.querySelector?.('.quick-guide,.edict-board'))return;if(marchBook.isOpen())return marchBook.shortcut(e);if(nightMarket.isOpen())return nightMarket.shortcut(e);if(academy.active())return academy.shortcut(e);if(engineers.isOpen()||daily.isOpen()||charts.isOpen()||drillPanel.open||parley.isOpen()||campaign.isOpen()||skinPanel.open||story.open||viewer.open||collection.open||feed.open)return;if(!panel.open&&engineers.active()&&e.code==='KeyE'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.repeat){e.preventDefault?.();engineers.open();return}if(mode==='play'&&e.code==='KeyM'&&!panel.open&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.repeat){e.preventDefault?.();marchBook.open();return}if(!panel.open&&mode==='play'&&e.code==='KeyV'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.repeat){decrees.open();return}if(drillShortcut(e))return;if(!panel.open)keys.add(e.code);if(e.code=='Escape'&&aim&&!panel.open)cancel();if(e.code==='KeyR'&&!e.repeat&&!panel.open)watch.playerRecall();if(e.code=='KeyH'&&!e.repeat&&!panel.open)guardToggle();if(e.code=='KeyQ'&&!e.repeat&&!panel.open)$('cast').click();if(e.code=='Space'){e.preventDefault();if(!e.repeat){if(panel.open)$('back').click();else if(mode=='pick')go.click();else $('pause').click()}}}
document.onvisibilitychange=()=>{if(harbor.isOpen())return;if(lastBackup.isOpen()&&document.hidden)return lastBackup.pause();if(nightMarket.isOpen()&&document.hidden)return nightMarket.pause();if(!academy.active()&&!marchBook.isOpen()&&document.hidden&&mode=='play'&&!engineers.isOpen()&&!daily.isOpen()&&!charts.isOpen()&&!drillPanel.open&&!parley.isOpen()&&!campaign.isOpen()&&!feed.open&&!collection.open&&!viewer.open&&!panel.open&&!skinPanel.open&&!story.open)$('pause').click()}
let prev=0,last=0,lastMap=-100,lastPick='',frozen=false
function frame(ms){let dt=Math.min(.08,(ms-prev)/1000);prev=ms
if(document.hidden||harbor.isOpen()){requestAnimationFrame(frame);return}
if(chronicle.isOpen()){chronicle.animate(ms);requestAnimationFrame(frame);return}
if(marchBook.isOpen()){marchBook.animate(ms);requestAnimationFrame(frame);return}
if(league.isOpen()){league.animate(ms);requestAnimationFrame(frame);return}
if(hearings.isOpen()){hearings.animate(ms);requestAnimationFrame(frame);return}
if(lastBackup.isOpen()){lastBackup.animate(ms);requestAnimationFrame(frame);return}
if(nightMarket.isOpen()){nightMarket.animate(ms);requestAnimationFrame(frame);return}
if(academy.isOpen()){academy.animate(ms);requestAnimationFrame(frame);return}
if(panel.open){doctrines.animate(ms);decrees.animate(ms);election.animate(ms);honors.animate(ms)}
if(engineers.isOpen()){engineers.animate(ms);requestAnimationFrame(frame);return}
if(daily.isOpen()){daily.animate(ms);requestAnimationFrame(frame);return}
if(charts.isOpen()){charts.animate(ms);requestAnimationFrame(frame);return}
if(parley.isOpen()){parley.animate(ms);requestAnimationFrame(frame);return}
if(drillPanel.open){animateDrill(ms);requestAnimationFrame(frame);return}
if(campaign.isOpen()){campaign.animate(ms);requestAnimationFrame(frame);return}
// Keep overlay animation independent from the world clock. The first
// covered frame still shows the latest order, then the scene stays still.
if(story.open||panel.open||skinPanel.open||viewer.open||collection.open||feed.open){
  if(!frozen)draw(ms)
  frozen=true;requestAnimationFrame(frame);return
}
let v=dt*550/cam.k;cam.x+=v*(keys.has('KeyD')-keys.has('KeyA'));cam.y+=v*(keys.has('KeyS')-keys.has('KeyW'));clampCam()
if(mode==='pick'){
  const view=[cam.x,cam.y,cam.k,me,mapSeed,grid].join('/')
  if(!frozen&&view===lastPick&&ms-lastMap<83){requestAnimationFrame(frame);return}
  lastMap=ms;lastPick=view;council.animate(ms)
}else lastPick=''
frozen=false
if(harbor.active())dt*=harbor.speed()
while(dt>0&&!story.open&&!feed.open&&!viewer.open&&!collection.open&&mode=='play'&&!panel.open&&!skinPanel.open){step(Math.min(dt,.025));dt-=.025}
if(ms-last>(mode==='pick'?650:150)){hud();last=ms}draw(ms);requestAnimationFrame(frame)}
let focusField=p=>{cam.k=1.25;cam.x=p.x-500/cam.k;cam.y=p.y-240/cam.k;clampCam()}
/* FERRY */
/* WATCH */
let consumeSplit=()=>false
/* CAMPAIGN */
/* ATLAS */
/* DRILL */
/* PARLEY */
/* CHARTS */
/* DAILY */
/* ENGINEERS */
/* DOCTRINES */
/* ACADEMY */
/* NIGHT MARKET */
/* MUSTER */
/* SELECTION LENS */
/* MOBILE */
/* GUIDE */
/* COURT */
/* EDICTS */
/* MARCH */
/* CHRONICLE */
/* EMBERS */
/* PRINTS */
/* ELECTION */
/* HONORS */
/* LOOKOUT */
/* CITADELS */
/* LAMPS */
/* APPEAL */
/* TOWNMAIL */
/* LEAGUE */
/* HOMECOMING */
/* RIVER SCENE */
/* HARBOR */
go.disabled=true;$('reroll').disabled=true;$('msg').textContent='正在绘制四境…'
function start(){
try{prepare()}catch(error){console.warn(error);for(let t of teams){
for(let b of [t.icon,t.face]){let g=b.getContext('2d');g.fillStyle=t.color;g.fillRect(0,0,b.width,b.height);g.fillStyle='#101a28';g.font='bold '+b.width*.54+'px sans-serif';g.textAlign='center';g.fillText(t.name[0],b.width/2,b.height*.7)}
t.city=surface(160,160);let g=t.city.getContext('2d');g.fillStyle=t.color;g.font='120px serif';g.fillText('♜',12,130)}}
if(modelWars.hero>=0)me=modelWars.hero
init(modelWars.daily?dayBook.issue().seed:modelWars.seed);go.disabled=false;$('reroll').disabled=false;council.sync();draw(0);requestAnimationFrame(frame)
if(modelWars.campaign)$('campaign').click()
if(modelWars.daily)daily.open()
if(modelWars.practice)academy.open()
if(modelWars.market)nightMarket.open()
if(modelWars.backup)lastBackup.open()
if(modelWars.appeal)hearings.open()
if(modelWars.league)league.open()
harbor.boot()
}
function backup(i){if(i==3){portraits=null;return}
let b=surface(300,240),g=b.getContext('2d')
g.fillStyle='#768754';g.fillRect(0,0,300,240)
if(i===2)ground=b;else if(i===1)cities=b;else faces=b
}
Promise.all([faces,cities,ground,portraits].map((img,i)=>new Promise(resolve=>{
let done=false;function finish(ok){if(done)return;done=true;if(!ok)backup(i);resolve()}
img.onload=()=>finish(true);img.onerror=()=>finish(false);setTimeout(()=>finish(false),6000)
img.src=$('asset'+i).src
}))).then(start).catch(e=>{$('msg').textContent='启动失败 '+e.message;console.error(e)})
})()
