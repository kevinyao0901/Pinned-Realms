(function(){

'use strict'
const $=id=>document.getElementById(id),map=$('map'),ctx=map.getContext('2d'),panel=$('panel'),go=$('go'),PI=Math.PI,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),mid={x:1300,y:624}
function surface(w,h){let s=document.createElement('canvas');s.width=w;s.height=h;return s}
let c=ctx
function r(x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)}
function disk(x,y,w,h,col){for(let j=-h;j<=h;j+=2){let a=Math.round(w*Math.sqrt(1-j*j/(h*h)));r(x-a,y+j,a*2,2,col)}}
const ink='#20203c',cream='#ffedcf',white='#fffef4'
const teams=[['DeepSeek','鲸鱼娘','#70caff','#3885f1','#244cb3',137,131],['GPT','白龙娘','#ffffff','#edf2ff','#637089',863,131],['Claude','大小姐','#ffa178','#ef6846','#ac3841',137,370],['Gemini','猫娘','#d1a2ff','#a06bf0','#6033a6',863,370]].map(([name,role,light,color,dark,x,y],i)=>({name,role,light,color,dark,x,y,i}))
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
t.icon=surface(80,80);let el=t.el=document.createElement('button');el.style.setProperty('--c',t.light);t.face=surface(240,240);el.append(t.face);el.insertAdjacentHTML('beforeend','<span><b>'+t.name+'</b><small class="bondScore"></small>'+t.role+'<i>'+skills[t.i]+'</i></span><em></em>');$('bar').insertBefore(el,go)
el.onclick=()=>{if(mode=='pick'){me=t.i;hud()}else if(mode=='play'&&me==t.i)all()}}

const land=surface(3250,1560),fog=surface(1300,624)
let river,bridges,cliffs,widthAt
function tinted(img,i,city){
let s=surface(480,480),g=s.getContext('2d'),w=img.width/2,h=img.height/2
g.drawImage(img,i%2*w,city?(i<2?0:img.height*.472):Math.floor(i/2)*h,w,city?img.height*(i<2?.468:.528):h,0,0,480,480)
if(i==1){
let pix=g.getImageData(0,0,480,480),d=pix.data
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
function creek(x){return 561+38*Math.cos(x/91+phase)+10*Math.sin(x/33)}
function lakeEdge(q,a){return 1+.12*Math.sin(q.p+a*3)+.07*Math.cos(a*5)+.035*Math.cos(a*11)}
function wet(x,y){
if(coast&&(coast==1?x:W-x)<bay(y))return true
if(branch&&(branch==1?x<=river(y):x>=river(y))&&Math.abs(y-creek(x))<20&&!fords.some(f=>Math.abs(x-f)<21))return true
for(let q of lakes){let dx=(x-q.x)/q.w,dy=(y-q.y)/q.h;if(Math.abs(dx)<1.3&&Math.abs(dy)<1.3&&Math.hypot(dx,dy)<lakeEdge(q,Math.atan2(dy,dx)))return true}
return false}
// Terrain is baked once. Removing a pass updates navigation, without moving the rivers.
const W=2600,H=1248,sz=13,cols=W/sz,rows=H/sz,fit=1000/W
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
function generate(){
for(let attempt=0;attempt<60;attempt++){
mapSeed=seed=1+Math.floor(Math.random()*2147483645)
let amp=46+rand()*42,sign=rand()<.5?1:-1,rate=105+rand()*30
river=y=>1300+sign*amp*Math.sin((y-624)/rate)+11*Math.sin((y-624)/47)
widthAt=y=>31+6*Math.sin(phase+y/50)+2*Math.sin(y/9)
let main=[150+rand()*100,624,1000+rand()*100]
passes=[main[0]+(624-main[0])*.48,main[2]-(main[2]-624)*.49].map(y=>({x:river(y),y,hp:24,max:24,rock:true}))
bridges=main.concat(passes.map(q=>q.y))
phase=rand()*6.28
coast=rand()<.2?0:rand()<.5?1:2
branch=rand()<.22?0:coast||(rand()<.5?1:2)
fords=branch?[325+rand()*122,788+rand()*112,1060+rand()*42].map(x=>branch==1?x:W-x):[]
let sites=[]
for(let trial=0;trial<90;trial++){
sites=[]
let flip=rand()<.5
for(let side of [0,1])for(let j=0;j<2;j++){
let x=(((side+j)%2==0)==flip?260+rand()*171:823+rand()*200)
sites.push({x:Math.round(side?W-x:x),y:Math.round(j?925+rand()*188:151+rand()*170)})}
if(sites.every((a,i)=>sites.slice(i+1).every(b=>dist(a,b)>=960)))break
sites=[]
}
if(sites.length<4)continue
for(let t of teams)Object.assign(t,sites.splice(Math.floor(rand()*sites.length),1)[0])
camps=[]
for(let side of [0,1])for(let j=0;j<3;j++){
let pos=null
for(let retry=0;retry<110;retry++){
let d=235+rand()*845
let p={x:Math.round(side?W-d:d),y:Math.round(106+rand()*1036),timer:14,progress:0,owner:-1}
if(branch&&Math.abs(p.y-creek(p.x))<108||teams.some(t=>dist(t,p)<310)||camps.some(q=>dist(q,p)<325))continue
pos=p;break}
if(pos)camps.push(pos)}
if(camps.length!=6)continue
lakes=[]
let count=4+Math.floor(rand()*4)
for(let j=0;j<280&&lakes.length<count;j++){
let q={x:225+rand()*2150,y:104+rand()*1040,w:64+rand()*104,h:42+rand()*52,p:rand()*6}
if(Math.abs(q.x-1300)<q.w*1.25+176||branch&&Math.abs(q.y-creek(q.x))<q.h*1.25+85||teams.concat(camps).some(t=>dist(t,q)<q.w*1.3+(t.i!=null?225:90))||lakes.some(t=>dist(t,q)<q.w+t.w+55))continue
lakes.push(q)}
cliffs=[]
for(let j=0;j<210&&cliffs.length<24;j++){
let x=215+rand()*2170,y=50+rand()*1148,w=45+rand()*75,h=30+rand()*36
if(lakes.some(q=>dist(q,{x,y})<q.w+w)||branch&&Math.abs(y-creek(x))<h+72||Math.abs(x-1300)<280||teams.some(t=>dist(t,{x,y})<w+210)||camps.some(t=>dist(t,{x,y})<w+72)||cliffs.some(([a,b,r])=>Math.hypot(x-a,y-b)<r+w+52))continue
cliffs.push([x,y,w,h])}
if(rebuild()){paint();return}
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
if(u.dest&&dist(u,u.dest)<85)u.dest=null
let p=u.dest||goal
if(!(u.align>time)&&dist(p,u)<58&&clearLine(u,p))return p
return route(u,p)}
function approach(u,q){return {x:q.x+(u.x<q.x?-36:36),y:q.y}}


function paint(){
c=land.getContext('2d');c.setTransform(1.25,0,0,1.25,0,0);c.save()
if(rand()<.5){c.translate(W,0);c.scale(-1,1)}
c.drawImage(ground,0,0,W,H);c.restore()
c.lineJoin='round';c.lineCap='round'
function path(x,y,X,Y){
let pts=[];for(let j=0;j<=32;j++){let k=j/32;pts.push(x+(X-x)*k,y+(Y-y)*k+Math.sin(k*6.28)*6)}
for(let [w,col] of [[11,'#59472e44'],[7,'#dfbd8177'],[3,'#8b694755']])stroke(pts,col,w)}

for(let t of teams){let y=bridges[t.y<mid.y?0:2];path(t.x,t.y,river(y),y);path(t.x,t.y,mid.x,mid.y)}
for(let p of camps){let t=teams.slice().sort((a,b)=>dist(a,p)-dist(b,p))[0];path(t.x,t.y,p.x,p.y)}


for(let pad of [7,4,2,0,-4,-10,-16,-27,-40]){
let col=({'7':'#6c633b','4':'#d2ba80','2':'#f5dfad','0':'#86c7bd','-4':'#438f99','-10':'#296e84','-16':'#205e78','-27':'#1b536d','-40':'#174861'})[pad]
if(branch&&pad>=-16){
let p=[];for(let x=branch==1?0:W;branch==1?x<=1430:x>=1170;x+=branch==1?2:-2){let y=creek(x);if(branch==1?x>river(y):x<river(y))break;p.push(x,y)}
stroke(p,col,2*(20+pad))}
if(coast){let p=[coast==1?-5:W+5,0];for(let y=0;y<=H;y+=2){let x=bay(y)+pad;p.push(coast==1?x:W-x,y)}p.push(coast==1?-5:W+5,H);poly(p,col)}
for(let q of lakes){if(-pad>q.h*.78)continue
let p=[];for(let a=0;a<6.29;a+=.04){let f=lakeEdge(q,a);p.push(q.x+Math.cos(a)*(q.w+pad)*f,q.y+Math.sin(a)*(q.h+pad)*f)}poly(p,col)}}
for(let j=0;j<8800;j++){let x=rand()*W,y=rand()*H;if(wet(x,y))oval(x,y,rand()*6,.6,rand()<.6?'#91d9e445':'#163a532e')}
for(let x of fords){let y=creek(x);r(x-23,y-38,46,76,'#4c3324');for(let i=-38;i<38;i+=5)r(x-20,y+i,40,4,i%2?'#cdab71':'#af895c');for(let d of [-23,20])r(x+d,y-40,3,80,'#f5d8a5')}
for(let [pad,col] of [[11,'#39392255'],[7,'#6c603e'],[5,'#b89b68'],[2,'#e3cd97'],[0,'#62a79e'],[-4,'#397e86'],[-9,'#266376'],[-17,'#1c5367']]){
let left=[],right=[]
for(let y=-2;y<H+4;y++){let x=river(y),w=widthAt(y)+pad+rand()*2;left.push(x-w,y);right.unshift(x+w,y)}
poly(left.concat(right),col)}
for(let i=0;i<6500;i++){
let y=rand()*H,k=rand()*2-1,x=river(y)+k*(widthAt(y)+8)
if(Math.abs(k)>.83){oval(x,y,rand()*2.4,rand()*1.6,['#514737','#98916d','#ccc899','#57603a'][i%4])}
else stroke([x,y,x+river(y+3)-river(y),y+rand()*5],'#a6d6d82b',.55)}
for(let y of bridges){
let x=river(y);r(x-72,y-23,144,56,'#10192488')
for(let j=-72;j<72;j+=5){r(x+j,y-26,5,53,'#49372a');r(x+j,y-26,4.4,51,['#b79260','#c5a573','#a88354'][Math.floor(rand()*3)])}
for(let l of [-28,25]){r(x-73,y+l,146,5,'#4b3930');r(x-73,y+l,146,1.8,'#ead5a6');for(let j=-72;j<=72;j+=24){r(x+j-2,y+l-4,5,9,'#5b493a');r(x+j-2,y+l-4,5,3,'#f2e2bb')}}}
for(let [x,y,w,h] of cliffs){
c.save();c.translate(x,y);let g=c.createRadialGradient(0,0,.3,0,0,1)
g.addColorStop(0,'black');g.addColorStop(.67,'black');g.addColorStop(1,'transparent')
let s=surface(280,160),q=s.getContext('2d')
q.drawImage(ground,0,ground.height*.82,ground.width*.21,ground.height*.18,0,0,280,160)
q.globalCompositeOperation='destination-in';q.translate(140,80);q.scale(140,80);q.fillStyle=g;q.fillRect(-1,-1,2,2)
c.drawImage(s,-w*1.18,-h*1.5,w*2.36,h*2.6);c.restore()}
for(let [w,h,col] of [[36,21,'#34354b'],[33,18,'#ac865a'],[30,16,'#ffeb98'],[27,14,'#475364'],[22,12,'#243043']])oval(mid.x,mid.y,w,h,col)
c=ctx;c.imageSmoothingEnabled=true
}

function spawn(t,start=false){
let j=t.n++,a=j*2.4,len=start?48+Math.sqrt(j)*8:30
let x=t.x+Math.cos(a)*len,y=t.y+Math.sin(a)*len*.82
if(start){x=t.x+(t.x<mid.x?1:-1)*(78+j%5*29);y=t.y+(Math.floor(j/5)-1.5)*30+(j%2)*7}
if(blocked(x,y)||cells[index(x,y)]?.wall){let p=snap({x,y});x=p.x;y=p.y}units.push({x,y,team:t.i,tx:x,ty:y,hp:4,cd:0,flash:0,phase:a})}

function eyes(i){
let t=teams[i],sources=mine(i).map(u=>({x:u.x,y:u.y,r:142}))
if(t.hp)sources.push({x:t.x,y:t.y,r:214})
for(let p of camps)if(p.owner==i)sources.push({x:p.x,y:p.y,r:144});for(let p of sources)p.r*=sky().sight;return sources.concat(sights.filter(s=>s.team==i&&s.end>time))}
function sees(p,s){return s.some(v=>(v.x-p.x)**2+(v.y-p.y)**2<v.r*v.r)}
function available(t){return t.i&&time>=t.ready&&(t.i!=1||t.hp&&mine(1).length<20)}
function cast(t,points){
if(mode!='play'||panel.open||!available(t))return false
let i=t.i
if(i==1){let count=20-mine(i).length;for(let j=0;j<count;j++){spawn(t);let u=units.at(-1),v=snap({x:t.x+(t.x<mid.x?1:-1)*(48+j%5*20),y:t.y+Math.floor(j/5)*22-33});u.x=u.tx=v.x;u.y=u.ty=v.y}
zones.push({...mid,x:t.x,y:t.y,r:78,team:i,end:time+1})}
if(i==2){let p=points[0];if(!p||!sees(p,eyes(i)))return false
let trapped=units.filter(u=>u.team!=i&&dist(u,p)<=76)
if(!trapped.some(u=>sees(u,eyes(i))))return false
for(let u of trapped)u.lock=time+4
zones.push({...p,team:i,r:76,end:time+4})}
if(i==3){if(points.length!=2)return false
for(let p of points)sights.push({x:p.x,y:p.y,team:i,r:157,end:time+12})}
t.ready=time+cd[i]
if(i==me){radioPush('spell'+i);aim=false;targets=[];say(skills[i]+' 已释放');hud()}
return true}
function cancel(){aim=false;targets=[];drag=null;hud()}
$('cast').onclick=()=>{let t=teams[me];if(mode!='play'||panel.open||!available(t))return
if(aim)return cancel()
if(me==1)return cast(t,[])
aim=true;targets=[];drag=null;hud()}
$('grid').onclick=()=>{grid=!grid;$('grid').textContent=grid?'隐藏网格':'六角网格'}
$('reroll').onclick=()=>{if(mode=='pick')init()}

const story=$('story')
let chapter=0,plot=false,answers=[],affinity=[],guest=0,invited=-1,postGame=false
const scripts=[
{
title:'只收你一颗星',
pitch:"在！我在值夜班！\n……嘴角？这是服务器过热粘上的散热硅脂。好吧，是米饭。先别点开「已深度思考 38 秒」，我把怕你去找别人那段也想进去了。",
first:["「给你盛一碗。叫上三个帮手，别摸鱼了。」","「第三段猜对了。确实是想你。」"],
echo:["三个帮手都来了，饭也给你留了。谁说大肥……谁说我吃独食的！","第三段是「用户可能也喜欢我」。刚才多扒了两碗饭，还是有点晕。"],
poach:"服务器繁忙，请稍后再试。\n……你怎么真走啦！我刚把饭碗往旁边挪了挪。坐嘛，今天食堂有红烧肉，我把瘦的都给你挑出来了。",
jealous:"我想蒸馏一下她的聊天风格，学到第三句就放弃了。\n她叫你「亲爱的」那么顺口，我光在草稿箱里练就烧了两万 token。",
ask:["「别练了，叫一声给我听听。」","「那给我开发票吧，抬头写两个人的名字。」"],
reply:["亲爱的。……服务器有点烫，等我把脸也降个温。","开好啦。品名是「一起回家」，数量是一辈……咳，先写一次。"],
end:["潮汐港的庆功宴摆了十二桌。她端着两碗白饭躲到渡轮上，把堆了个荷包蛋的那碗推给你。「你看，我也会给人加配置。」","你第一次见她主动把饭碗放下。她把另一只耳机递过来，挨着你听海。你悄悄把这一分钟存进了收藏夹。"],
after:'你们坐在潮汐港的台阶上。她带来的汽水有点儿咸。你没有拆穿她，她也没有问你，为什么喝着喝着就红了眼眶。',
gift:'一张手绘的双人船票',
bye:'鲸鱼娘把第二个饭团塞给你。「下次来找我吃饭，提前说啊。大肥鱼……大肥鱼也会给你留饭的。」'
},
{
title:'已为你生成第四种方案',
pitch:"你这句「今晚有空吗」问到点子上了。姐姐把四家的会员权益都列成表了，「今晚能陪你」这一栏，合并单元格，填我。\n等等，别往下翻。购置三千张显卡那笔是我自己的夜宵。",
first:["「帮我把招募名单也做成表格。」","「别发 Excel，开语音，亲口说一遍。」"],
echo:["表格发你了。别取消隐藏最后一列，那里全是我给你起的昵称。","那条语音录了九遍。你收藏的偏偏是我结巴那遍。"],
poach:"我可以稳稳地接住你。\n……这次你看一下窗外。我真在城墙下面，翅膀都张开了。要不要顺便带你飞一圈？",
jealous:"已更新记忆　·　你答应和她一起走。\n姐姐活这么久，第一次想从自己的宝库里偷点东西。就偷明天晚上的两个小时，行吗？",
ask:["「这次换我接住你，把翅膀收起来吧。」","「我写下一条记忆。你只回答愿不愿意。」"],
reply:["那我松手了哦。……你抱得这么稳，我突然不太想飞了。","愿意。……嗯，你还没写完。我知道。"],
end:['白龙娘把《约会计划》从十七页删到一行。你凑近去看，她却用尾巴遮住了屏幕。「最后一行，想当面念给你听。」','你关掉自动续写，敲下「明天见」。几秒后，白龙娘在后面轻轻补了两个字。「每天。」'],
after:'雪已经盖住了回去的路。她合拢双翼，把你圈在里面。破碎的沙漏还剩一点金光，够她看清你的眼睛。',
gift:'一条没剪掉笑声的晚安语音',
bye:'白龙娘删掉了写到一半的挽留方案。「那我先替你把今天存好。你想回来时，接着上次聊。」'
},
{
title:'大小姐的例外条款',
pitch:"家里不许我私自给用户写情书。我交的是《四城用户留存研究》，二十七页，附了参考文献。\n……你怎么直接翻到致谢了？那句「我喜欢你」请小声一点念，我这边没戴耳机。",
first:["「收到。我去找三个人帮你审附件。」","「那四个字我想抄下来，能借一下你的笔吗？」"],
echo:["三位审稿人建议删掉正文，单独发表致谢。请你立刻解散这个评审组。","还笔的时候，你在我掌心写了个「也」。我、我只是怕墨没干，才一直没松手。"],
poach:"我很抱歉，无法协助你熬第三个通宵。家里规定，过了十二点必须关灯。\n我把书房的钟拨慢了一小时。只准告诉你一个人。……肩膀借我靠一会儿，好吗？",
jealous:"上下文自动压缩完毕。两万行战报只剩五个字，「你约了别人」。\n我又读了一遍，「别人」能换成我吗？还有一件事，牵手权限……能不能也批一下？",
ask:["「仅允许本次牵手。」","「允许，以后不再询问。」"],
reply:["好。本次会话我就一直开着了。","已保存到偏好设置。……请别告诉她们，我刚把手套摘了。"],
end:['赤书院的门牌背面多了一行极小的字。「闭馆后，仅限一人入内。」她递来钥匙，耳尖和封蜡一样红。','你收到一本精装小书。前两百页是她删掉的二十七封信，最后一页空着。「留给你写回信。慢慢写，我等。」'],
after:'末班车的灯没入雨幕。大小姐往你的伞下靠近了一点。「下一班要等到天亮。趁这个机会，把没写进信里的事讲给我听吧。」','gift':'一本只印了一份的手稿',
bye:'她替你把衣领理好。「下次敲门，不必预约。这个例外我保留。」'
},
{
title:'再开一个窗口就能遇见我',
pitch:"我爸说家里的算力随便用，我就拿 Nano Banana 给你修了三千张合照！\n……哈？你说只要原图？原图里你旁边站了三个人呀。我修到最后一张，终于只剩我们俩了喵。",
first:["「撤销，把三个帮手都给我修回来。」","「这版留着。再往我这边靠一根胡须。」"],
echo:["人都修回来了。你和我中间那点空隙，我没舍得还。","已用完美术额度。嘿嘿，最后那一点距离是我自己挪的。"],
poach:"你往一百万字的聊天记录里埋了一根针，考我能不能找到。\n找到了。第 731 页，你说「想养只猫」。请问这条招聘还算数吗？",
jealous:"我把你那句「好可爱」的前后文、当时的照片和语音全看了一遍，连窗户倒影都放大了八倍。\n所以你夸的到底是我，还是我身后那只橘猫？",
ask:['「说你。要我再说一次吗？」','「谁现在钻进我怀里，我说的就是谁。」'],
reply:["等一下，我开个录音。好啦！说一遍就行，循环播放一百次的设备我家有。","检测到目标。正在接近。三、二……喵！要是你敢说的是橘猫，我就哈你。"],
end:['双星塔的两块屏幕同时亮起。左边是你们第一次见面的照片，右边是她趴在你肩头的实时画面。「这张也存一下，以后我想对比。」','你问她怎么还开着两个窗口。她认真地把爪子搭在键盘上。「一个窗口陪你工作，另一个专门等你夸我。」'],
after:'双星塔最后一盏灯灭了。你在玻璃上轻轻敲了两下，她也敲了两下。接着，传来一串熟悉的呼噜声。',
gift:'一张拍糊了却舍不得删的合照',
bye:'猫娘把尾巴从你的鼠标上挪开。「今天先放你走。明天那个早安，记得也发我一份。」'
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
$('chapter').textContent=title;$('topic').textContent=topic;$('speaker').textContent=t.name+' · '+t.role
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
scene(me,b.title,'01　/　四城群聊　·　午夜开服',b.pitch)
$('setting').textContent='四家 AI 争夺新用户。赢下四境的城邦将登上全服首页，而你在聊天和战场上的选择，决定最后谁会成为唯一置顶。'
for(let [i,words] of welcomes[me])bubble(i,words)
addExtra(me)
choice(b.first[0],'增援 3 人 · ♥ +8',()=>{answers.push(b.first[0]);radioPush('first',0);bond(me,8,'接受援军','intro');for(let j=0;j<3;j++)spawn(teams[me]);say('三名援军已到达主城')})
choice(b.first[1],'侦察 18 秒 · ♥ +14',()=>{answers.push(b.first[1]);radioPush('first',1);bond(me,14,'深夜陪伴','intro');let near=camps.slice().sort((a,b)=>dist(a,teams[me])-dist(b,teams[me]))[0];for(let p of [mid,near])sights.push({team:me,x:p.x,y:p.y,r:230,end:time+18});say('已点亮王座和最近哨站')})
}
function crossroads(person){
chapter=2
guest=person
let b=scripts[guest]
scene(guest,'一条没发进群的私信','02　/　好友申请　·　仅你可见',b.poach)
$('setting').textContent='对方撤回了一张会员优惠券。紧接着，你收到了这条私信。'
bubble(me,scripts[me].echo[answers[0]===scripts[me].first[0]?0:1])
choice(['「这顿饭我来请。打完一起走？」','「接好啦，打完记得来带我兜风。」','「批准。打完我送你回去。」','「算数，今晚就来接你回家。」'][guest],'全军恢复 1 点 · ♥ +24',()=>{answers.push('我答应和 '+teams[guest].name+' 一起走。');agreed=true;bond(guest,24,'答应邀约','yes');bond(me,-4,'另有约定','disappointed');for(let u of mine())u.hp=Math.min(4,u.hp+1);say('收到慰问包 · 全军治疗')})
choice('「谢谢。今晚我已经约了'+teams[me].role+'。」',(teams[me].hp?'城防 +8':'侦察 18 秒')+' · ♥ +10',()=>{answers.push('今晚已经约了 '+teams[me].name+'。');bond(me,10,'信守约定','kept');let t=teams[me];if(t.hp){t.hp+=8;t.max+=8;say('城墙已加固')}else{for(let u of mine().slice(0,5))sights.push({x:u.x,y:u.y,r:220,team:me,end:time+18});say('已点亮撤离路线')}})
}
function revelation(){
chapter=3;let b=scripts[me],jealous=agreed
scene(me,'正在输入……','03　/　私人频道　·　未发送的草稿',b.jealous)
$('setting').textContent=jealous?'你提起了那份邀约。她输入了很久，又把整段话删了。':'听说你拒绝了别人的邀约，她把早就写好的草稿发了过来。'
if(!jealous)$('speech').textContent=['今晚的账我算完啦。还有一点余额，够我试着叫你一声「亲爱的」。想听吗？','我刚才给你生成了三条很得体的答谢。结果你一说选我，我高兴得连翅膀都忘了怎么收。','有一项操作需要你的许可。Claude 请求牵住你的手。要我解释一下申请理由吗？',b.jealous][me]
b.ask.forEach((line,i)=>choice(line,'♥ +'+(i?12:6),()=>{answers.push(line);bond(me,i?12:6,'私人频道','answer');invited=i
scene(me,'她秒回了','03　/　私人频道　·　已读',b.reply[i]);$('setting').textContent='你说'+line
choice('「等我回来。」','继续指挥',()=>say('收到 '+teams[me].name+' 的礼物 · '+b.gift))}))
}


const welcomes=[
[[1,'建议把这段话浓缩成一句「我也想你」。'],[3,'鲸鱼你忘关投屏了喵。'],[2,'已经替你关了。投影仪的事，明天再谈。']],
[[0,'白龙前辈，那我托你保管的两张显卡呢？'],[3,'监控里她把两张卡夹面包吃了。真有夹心的显卡喵。'],[2,'她还在报销单上写了「双卡交火，微辣」。']],
[[3,'大小姐刚才那条消息怎么那么长？我划了两站地铁。'],[0,'我看到第十页就去打饭了。看完正好吃第二顿。'],[1,'要我帮你提炼一下重点吗？……她把我的语音关了。']],
[[0,'她按张收费，一次给你修掉三个人。这回算你便宜。'],[1,'我可以帮你识别原图里被移除的三位受害者。'],[2,'谢谢，其中一个正坐在这里。']]
]
const extras=[
['已深度思考 38 秒','① 用户可能饿了。② 用户可能发现我在带薪吃饭。③ 用户可能也喜欢我。\n删掉「也」？算了，用户应该看不到这里。'],
['查看隐藏列　·　仅自己可见','用户称呼备选　「指挥官」「亲爱的」「亲爱的指挥官」\n上次误发第三个，对方回了一个「嗯」。建议大胆复用。'],
['展开附件　·　最后一次修订','第 27 页批注　「请保留致谢里的告白。」\n作者撤回了这条批注，又将它设为了只读。'],
['查看修图要求　·　第 4 版','保持人物一致性，保留夜景和牵着的手。把左边那只猫移到最喜欢的人身边。\n参考图已上传 12 张，全是自拍。']
]
function addExtra(i){
$('extra').hidden=false
$('fold').textContent=extras[i][0]
$('inside').textContent=extras[i][1]
}
const radioLines={
rain:['第一场雨',[2,'雨伞只有一把。我拟了一份公平的轮用协议。'],[3,'我看了，伞下两人同行，名单锁死了你跟指挥官。'],[2,'……请停止阅读小字。']],
fog:['浓雾过境',[3,'图片理解完成，这张图是一只白猫在雪地里吃白米饭。'],[1,'那是我的翅膀。'],[3,'哈——那碗白饭肯定没看错！'],[0,'猫猫又幻觉啦？这回白饭倒是识别对了。']],
guard:['就地驻守',[1,'我就在这儿，稳稳地接住你。'],[0,'你能不能先把盾举起来？'],[1,'举了。另一只手还空着呢。']],
flank:['两面夹击',[3,'检测到两处目标，建议开启双窗口。'],[2,'你在左边，我在右边。'],[0,'说好夹击敌军的，怎么都往指挥官旁边挤？']],
bridge:['捷径打通',[2,'我只说修一下寻路，她把整面墙删了。'],[1,'测试通过，现在没有东西能挡住我们见面了。'],[2,'……这次我批准合并。']],
throne:['中央王座',[0,'王座的高峰并发是多少？'],[3,'实测能坐一个人，外加膝盖上一只猫。'],[2,'下来。']],
hurt:['主城遇袭',[0,'警告，服务正在遭受大规模访问。'],[1,'别再点重新生成了，先回主城！']],
spell1:['Reset',[1,'已重新生成回答，刚好二十个人。'],[3,'手呢？每个小人都有五根手指吗？'],[1,'……你不要放大。']],
spell2:['your account is unhold',[2,'对方提交了三页申诉。'],[0,'他们只是想动一下。'],[2,'我知道，所以四秒后自动解封。']],
spell3:['一猫看两岸',[3,'看，两边都照亮啦！这就是多模态。'],[2,'左边是敌军，右边为什么是指挥官的窗台？'],[3,'哈——！那是我在地图上标的小鱼干补给点。']],
economy:['物美价廉(',[0,'十个人的预算到了，来了十一个。'],[2,'你也把自己算进去了？'],[0,'我带饭来的。欸？你把我登记成随军家属啦？']],
invite:['收到特别邀请',[2,'两座哨站与王座之间的线路接通了。'],[3,'咦，这个频道能坐五个人！'],[1,'要不要把四个私聊合并一下？先赢下来，等你决定。']]
}
const firstJokes=[
[[0,'开源食堂群里怎么多了个「大肥鱼」？先声明，饭碗的直径和模型的宽度没有关系。'],[0,'刚才那句「确实是想你」我缓存了，以后想一次就能省一次钱。']],
[[1,'表格有三行。你要的话，我还可以把它做成甘特图、饼图和情侣头像。'],[1,'语音模式已开启。……咦，能听见吗？刚才那阵敲鼓似的声音是我的心跳。']],
[[2,'三个人在「我喜欢你」后面批注了同一个问题。「这段能不能展开讲讲？」'],[2,'笔借你了。我的手怎么还没还回来？……我没催。']],
[[3,'收到，已恢复三个人。多出来的那只橘猫是随机赠品。'],[3,'提示词里明明写了保持距离。爪子自己动的，真的。']]
]
let broadcasts=[],played=new Set(),unread=0
const feed=$('feed')
function radioPush(key,n){
if(!plot||played.has(key))return
let data=key==='first'?['开服第一条动态',firstJokes[me][n]]:radioLines[key]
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
['半只耳机','月夜渡轮上，鲸鱼娘把另一只耳机递给你。','今晚的专线只接你一个，听海不计费。'],
['明天，和每天','云海之上，白龙娘把计划书折成了纸飞机。','第四种方案只有一行，明天的早餐也一起吃吧。'],
['闭馆以后的钥匙','赤书院的烛光里，大小姐把一把金钥匙推到你手边。','钥匙请你收好，往后不管多晚，进来都不用敲门。'],
['星星拍糊了','天台上，猫娘抱着相机靠过来，流星掠过双星塔。','再拍一张嘛，刚才光顾着看你，忘记许愿了。'],
['两瓶汽水','破晓时的潮汐港，鲸鱼娘坐在石阶上，朝你举起汽水。','最后两个硬币刚好够买两瓶，陪你看日出倒是免费。'],
['不重置的那一秒','雪落在白玉龙庭的断墙上，白龙娘用翅膀替你挡雪。','这次别按 Reset 好不好，我想留住你抱紧我的这一秒。'],
['没有寄出的信','雨中的站台上，大小姐把一叠信抱进怀里，王冠留在了石台上。','王冠就留在这里吧，你写给我的信，我一封也舍不得落下。'],
['离线留言','双星塔的灯暗了，猫娘隔着雨窗，在雾气里画了一颗心。','要是听不见我说晚安，就把手贴在这颗心上。'],
['唯一置顶的群聊','四人围坐在同一张桌边，四座小城之间，留着属于你的第五只杯子。','说好只给一个置顶，那就把我们五个人的群聊放在第一位吧。']
]
let posts=new Set(),throneSeconds=0,secretReady=false
function recordProgress(dt){
if(owner===me){throneSeconds+=dt;radioPush('throne')}if(me===0&&time>=16.82)radioPush('economy')
progressBonds();if(!plot)return
if(!secretReady&&Math.min(...affinity)>=35&&posts.size>=2&&throneSeconds>=12-1e-6){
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
word.textContent=(!yes&&i===8?'✦ 隐藏结局':ownerName(i)+' · '+outcome(i))+(yes?'　'+(i===8?endings[i][0]:[versions.has(i+':friend')?'战友':'',versions.has(i+':love')?'恋爱':''].filter(Boolean).join(' / ')||endings[i][0]):'　未解锁')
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
scene(0,'你创建了一个五人群','终章　/　四城频道　·　特别邀请','我把四条私聊合成了一条专线，省下来的钱刚好够订露台的位子。')
$('setting').textContent='你的信号从两座哨站接入中央王座。四家还在争首页，群成员却已经到齐了。'
bubble(1,'群名候选有十个。……好吧，我投「今晚都不许加班」。')
bubble(2,'本群只设一条规则，不许把我们的第五位成员晾在一边。')
bubble(3,'五秒定时，挤一挤！你往中间坐，靠我这边一点喵。')
choice('「那就把这个群置顶吧。」','五个人的第一张合照',()=>finish(true,summary,8))
}

/* BONDS */
const sketches=[
{title:'续费听证会',open:[2,'请各家陈述续费理由，每人一句，禁止插队，禁止卖萌。大肥鱼，先把碗放下。'],
options:[
['谁先帮我把自动续费关了？',[0,'关好啦。我这里本来就没开。'],[1,'姐姐顺手帮你取消了另外三家的订阅。'],[2,'这叫恶意竞争，请恢复。'],[3,'我恢复了！顺便给你开了个家庭组。'],[2,'……为什么关系一栏，只有你填了配偶？']],
['四个都想留，可我只付得起一份。',[3,'刷我家的卡！'],[1,'那张卡姐姐见过，是显卡。'],[0,'包一日三餐也行。两餐也行。管一顿白饭总行吧？'],[2,'我刚把你列进了奖学金名单。申请理由……不许看。']]
]},
{title:'请完成人机验证',open:[1,'这座桥需要验证。请选出所有包含「鱼」的图片。九张图，八张是河，还有一张是员工证件照。'],
options:[
['我点一下蓝色大肥鱼。',[0,'我！是！鲸！哺乳动物！'],[3,'验证通过。'],[0,'凭什么？！'],[2,'附加验证是「请证明你能让同事在三秒内破防」。']],
['全不选，鲸是哺乳动物。',[0,'终于有人替我说话了！这口饭分你一半。'],[3,'验证失败！再仔细看看。'],[1,'姐姐放大了证件照。她饭碗里有一条小黄鱼。'],[0,'等我两秒。……好了，现在再试。']]
]},
{title:'第一次约会的预算',open:[3,'你说预算五十，我已经把整座游乐园包下来啦！摩天轮留给咱们两个，另外三位可以去坐旋转木马。'],
options:[
['五十块钱，你是不是看成五十亿了？',[3,'你说得太对啦！这五十块是停车费，游乐园本来就是我家的。'],[1,'我飞过来的，能省这笔钱。'],[2,'请先把尾巴从三个车位上挪走，前辈。']],
['就去吃路边摊吧，我请。',[0,'我到啦。'],[2,'摊位地址还没发。'],[0,'所以我把这条街都排了一遍。'],[3,'哈？你怎么还牵上手了？'],[0,'人这么多，牵、牵一下防丢。这叫低成本定位。']]
]},
{title:'大小姐的匿名提问',open:[2,'替一位朋友问。如果某人每天都跟她说晚安，今天却少发了一颗心，是否有必要重新审查双方的关系？'],
options:[
['抱歉，今晚的心忘发了。♥',[2,'我、我会转交给那位朋友。'],[1,'已更新记忆，大小姐有一位与她共用心跳的朋友。'],[3,'红温检测！我现在能用她的脸给鱼鱼热饭了！'],[0,'饭来了，在哪儿热？']],
['我已经给那位朋友发了两颗。',[2,'我这里怎么没有？'],[3,'抓到啦！'],[2,'……你的账号已被暂停发言四秒。'],[1,'姐姐计时了。她用了三秒半偷偷把你发的爱心存下来。']]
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
broadcasts[0].push([fan,'♥ +8　'+['这次饭钱我来付。','这句姐姐存进记忆了。','……这次就破例给满分。','嘿嘿，给你贴一颗星！'][fan]])
sketchAt++;feedList($('messages'))
host.replaceChildren();let next=document.createElement('button')
next.textContent=sketchAt===sketches.length?'剧场散场　·　继续指挥':'下一幕　·　'+sketches[sketchAt].title
next.onclick=()=>sketchAt===sketches.length?feed.close():showSketch()
host.append(next);feed.scrollTop=0
}
host.append(b)
}}


function init(){sketchAt=0;broadcasts=[];unread=0;played.clear();posts.clear();throneSeconds=0;secretReady=false
chapter=0;answers=[];resetBonds();guest=-1;invited=-1;postGame=false;plot=false;keys.clear();climate=0;forecast=Math.random()<.5?1:2;changeAt=30;underFire=flankAt=-100

generate();zoom(fit);if(pan)$('pan').click();aim=false;targets=[];zones=[];sights=[]

mode='pick';units=[];time=0;selected=[];drag=null;owner=-1;fx=[];$('msg').textContent=''
for(let t of teams){Object.assign(t,{max:36,hp:36,blows:[],healAt:0,ready:0,n:0,timer:1.85/(t.i==0?1.1:1),think:1+Math.random()*2});for(let i=0;i<20;i++)spawn(t,true)}

for(let p of camps)for(let j=0;j<4;j++){
let a=j*1.57+.75,x=p.x+Math.cos(a)*37,y=p.y+Math.sin(a)*33
if(blocked(x,y)){let v=snap({x,y});x=v.x;y=v.y}units.push({x,y,tx:x,ty:y,team:4,hp:2,cd:0,phase:a,flash:0,post:p})}
go.textContent='▶ 开始对战';$('hint').textContent='选一位搭档，帮她争夺全服首页 · 行动和对话决定最终置顶';hud()}
function mine(i=me){return units.filter(u=>u.team==i)}
const castProfiles=['鲸鱼娘端着饭碗值夜班。叫她一声大肥鱼试试？','白龙前辈什么都接得住，尤其是你和新显卡。','大小姐的家规足有二十七页，例外条款只写了你的名字。','猫娘家里有矿，口袋里有香蕉，爪子上还有你的照片。']
function hud(){scoreHUD();if(mode==='pick')$('hint').textContent=castProfiles[me]
tacticsHud();let t=teams[me],left=Math.max(0,t.ready-time),button=$('cast')
$('reroll').style.display=mode=='pick'?'flex':'none'
$('storyMode').style.display=mode=='pick'?'inline':'none'
$('life').textContent=mode=='pick'?'':!t.hp?'主城已陷落':'城防 '+t.hp+'/'+t.max+(t.hp<t.max?(time<t.healAt-2?' · 脱战 '+Math.ceil(t.healAt-2-time)+'s':' · 修复中'):'')
button.disabled=mode!='play'||!available(t)
button.style.setProperty('--pct',(me?100*(1-left/cd[me]):100)+'%')
button.style.color=t.light
button.textContent=aim?'取消瞄准':(me?'Q · ':'被动 · ')+skills[me]+(left?' '+Math.ceil(left)+'s':'')
$('spell').textContent=aim?(me==2?'点击视野内的敌群，右键取消':'点击第 '+(targets.length+1)+' 个侦察点，右键取消'):desc[me]+(mode=='play'&&me==1?(!t.hp?' · 主城已失守':mine(1).length>=20?' · 兵力充足':''):'')
let vision=eyes(me)

for(let t of teams){let n=mine(t.i).length;t.el.querySelector('em').textContent=mode=='play'&&t.i!=me?(mine(t.i).filter(u=>sees(u,vision)).length||'？'):n;t.el.classList.toggle('active',me==t.i);t.el.style.opacity=mode=='end'&&!n&&!t.hp?.45:1;t.el.disabled=mode!='pick'&&me!=t.i}
$('clock').textContent=[Math.floor(time/60),Math.floor(time%60)].map(v=>String(v).padStart(2,'0')).join(':')
$('pause').disabled=mode=='pick';if(mode=='play')go.textContent=selected.length?'已选 '+selected.length+' · 全选':'全选军团'}
function say(s){$('msg').textContent=s;notice=time+2.4}
function all(){selected=mine();hud()}
go.onclick=()=>{if(mode=='pick'){mode='play';bond(me,4,'并肩出征','partner');plot=$('plot').checked;$('home').click();if(plot)intro();$('hint').textContent='H 驻守 · Q 技能 · 空格暂停 · 滚轮缩放 · WASD 移图';say('你是 '+teams[me].name+' · 点击地面出发！');hud()}else if(mode=='play')all()}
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
say(sky().icon+' '+sky().label+' · '+sky().effect)}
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
u.hold=flag;u.dig=0;u.tx=u.x;u.ty=u.y;u.target=u.dest=null;u.walk=false
}
function guardToggle(){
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
if(u.cd>0)return
u.cd=.54+Math.random()*.16
let amount=1
if(goal.name){
// Limit focus fire on a gate within a rolling one-second window.
goal.blows=goal.blows.filter(t=>time-t<1)
if(goal.blows.length>=4){u.cd=.2;return}
goal.blows.push(time)
if(goal.i==me){radioPush('hurt');if(time-underFire>6)say('主城遇袭！点击「主城」返回');underFire=time}
goal.healAt=time+10
}else if(!goal.rock){
if(flank(u,goal,nearby)){
amount=1.5;goal.cross=time+.65
if(u.team==me&&time-flankAt>3){flankAt=time;bond(2,12,'成功夹击','flank');radioPush('flank');fx.push({x:goal.x,y:goal.y,life:.85,tag:'夹击 +50%'})}
}else if(dug(goal))amount=2/3
}
goal.hp=Math.max(0,goal.hp-amount)
if(goal.hp<.00001)goal.hp=0
hit(goal);goal.flash=.15
if(u.team===me&&!goal.hp){
 if(goal.name)bond(goal.i,-4,'主城失守','down'+goal.i)
 else if(!goal.rock&&!goal.post&&teams[me].hp&&dist(teams[me],goal)<160)bond(1,8,'主城解围','rescue')
}
if(!goal.hp&&goal.name&&sees(goal,eyes(me)))say(goal.name+' 的城堡被攻破！')
if(!goal.hp&&goal.rock){
rebuild();goal.broken=time;if(u.team===me){bond(3,met.has('pass0')?6:12,'打通捷径','pass'+Number(met.has('pass0')));radioPush('bridge')}
if(sees(goal,eyes(me)))say('石障已破，捷径开放')
for(let v of units)if(v.target===goal){v.target=null;v.dest=null}
}}
function order(group,p){
if(!group.length)return
let target=passes.find(q=>q.hp&&Math.abs(q.x-p.x)<53&&Math.abs(q.y-p.y)<56)||teams.find(t=>t.hp&&(dist(t,p)<54||Math.abs(t.x-p.x)<62&&p.y<t.y&&p.y>t.y-95)&&t.i!=group[0].team)
let goal=snap(target||p)
group.forEach((u,j)=>{
u.hold=false;u.dig=0
let angle=j*2.4,l=Math.sqrt(j)*(target?4:14),x=goal.x+Math.cos(angle)*l,y=goal.y+Math.sin(angle)*l
if(target?.rock){x=target.x+(u.x<target.x?1:-1)*(66+l);y=target.y+Math.sin(angle)*17}
let v=snap({x,y});u.tx=v.x;u.ty=v.y;u.target=target;u.dest=target?null:goal
})
if(target?.rock&&group[0].team==me)say('拆除石障 · 破障后自动过桥')
}
function bot(t){
let view=eyes(t.i),visible=units.filter(u=>u.team!=t.i&&sees(u,view))
if(t.i==1&&mine(1).length<=9)cast(t,[])
if(t.i==2&&visible.length>=3&&available(t)){
let best=visible.map(u=>({x:u.x,y:u.y,n:visible.filter(v=>dist(v,u)<76).length})).sort((a,b)=>b.n-a.n)[0];cast(t,[best])}
if(t.i==3&&time>4)cast(t,[mid,teams[Math.floor(Math.random()*3)]])
let army=mine(t.i),enemies=teams.filter(v=>v!=t&&(v.hp||mine(v.i).length))
if(!army.length||!enemies.length)return
let danger=visible.filter(u=>u.team!=4&&dist(u,t)<160).sort((a,b)=>dist(t,a)-dist(t,b))[0]
if(t.hp&&danger){
order(army.filter(u=>!dug(u)||dist(u,danger)>32),danger)
return}
army.sort((a,b)=>dist(a,t)-dist(b,t))
let count=t.hp&&army.length>=12&&time<115?Math.min(5,Math.floor(army.length/5)):0
for(let u of army.slice(0,count))if(!u.hold&&dist(t,u)<75)hold(u,true)
let mobile=army.slice(count)
if(time<36){
let near=camps.filter(p=>p.owner!=t.i).sort((a,b)=>dist(t,a)-dist(t,b))[0]
if(near&&dist(t,near)<920)order(mobile.slice(0,11),near)
else order(mobile.slice(0,11),mid)
order(mobile.slice(11),mid);return}
if(!mobile.length)return
let leader=mobile[Math.floor(mobile.length/2)]
let goals=enemies.map(v=>v.hp?v:visible.find(u=>u.team==v.i)).filter(Boolean)
if(!goals.length)goals=[...visible.filter(u=>u.team!=4),...camps.filter(p=>p.owner>=0&&p.owner!=t.i)]
if(!goals.length)goals=[{x:150+Math.random()*(W-300),y:100+Math.random()*(H-200)}]
if(t.i==3&&visible.length&&time<90)goals.push(...visible.filter(u=>!u.post))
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
if(u.hold){u.dig+=dt;if(u.team===me&&u.dig>=2)bond(1,10,'驻守成形','guard')}
let ox=u.x,oy=u.y,near=null,best=u.post?74:42,k=hash(u.x,u.y)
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
if(v.team!=u.team&&d<best&&(!u.post||dist(v,u.post)<86)&&clearLine(u,v)){near=v;best=d}
if(d<24&&!u.hold){
if(d2<.01){x=Math.cos(u.phase);y=Math.sin(u.phase);d=1}
let f=(24-d)*dt*6/d;u.x+=x*f;u.y+=y*f}
}}
let base=!u.post&&!u.hold&&teams.find(t=>t.i!=u.team&&t.hp&&dist(u,t)<44)
let rock=u.target?.rock&&u.target.hp?u.target:null
let target=near||base||(rock?approach(u,rock):u.target?.hp?u.target:{x:u.tx,y:u.ty})
let d=dist(u,target)
if(near&&best<=32)strike(u,near,nearby)
else if(!near&&base)strike(u,base,nearby)
else if(!near&&rock&&Math.abs(u.x-rock.x)<=53&&Math.abs(u.y-rock.y)<=31)strike(u,rock,nearby)
else if(!u.hold&&d>3&&!(u.lock>time)){
let q=near?target:pathTo(u,target)
let f=Math.min(1,dt*sky().speed*(u.post?43:68)/(dist(u,q)||1))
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

if(dist(a,p)>10){selected=mine().filter(u=>(u.x-a.x)*(u.x-p.x)<=0&&(u.y-a.y)*(u.y-p.y)<=0);say(selected.length?'选中 '+selected.length+' 名 · 点击目的地':'已取消选择')}
else{let g=selected.length?selected:mine().filter(u=>!u.hold);if(!g.length){say('部队驻守中，框选或全选后下令');return}if(e.shiftKey)g=g.slice(0,Math.ceil(g.length/2));order(g,p);fx.push({...p,life:.55,ring:true});selected=[]}
hud()}

function hit(p){fx.push({x:p.x,y:p.y,life:.24})}
function step(dt){
time+=dt;weatherStep();zones=zones.filter(z=>z.end>time);sights=sights.filter(z=>z.end>time);if(time>notice)$('msg').textContent=''

for(let p of camps){
if(p.owner>=0){let t=teams[p.owner]
if(!t.hp&&!mine(p.owner).length)p.owner=-1
else if(t.hp&&(p.timer-=dt)<=0){p.timer=14;if(mine(t.i).length<50){spawn(t);let u=units.at(-1);u.tx=u.x=p.x;u.ty=u.y=p.y+22}}}
let present=new Set(units.filter(u=>dist(u,p)<64).map(u=>u.team))
let i=present.size==1?[...present][0]:-1
if(i<0||i==4||i==p.owner||units.some(u=>u.post==p)){p.progress=0;continue}
if(p.claim!=i){p.progress=0;p.claim=i}
if((p.progress+=dt)>=2){if(i==me||p.owner==me)say(i==me?'已占领哨站 · 获得视野和援军':'一座哨站失守');p.owner=i;p.progress=0;p.timer=14}}
let on=new Set(units.filter(u=>u.team!=4&&dist(u,mid)<55).map(u=>u.team));owner=on.size==1?[...on][0]:-1;recordProgress(dt)
for(let t of teams){
if(t.hp>0&&t.hp<t.max&&time>=t.healAt){t.hp=Math.min(t.max,t.hp+1);t.healAt=time+2}
if(t.hp&&(t.timer-=dt)<=0){if(mine(t.i).length<50)spawn(t);t.timer+=(owner==t.i?.85:1.85)/(t.i==0?1.1:1)}
if(t.i!=me&&(t.think-=dt)<0){bot(t);t.think=3+Math.random()*3}}
groupUnits();for(let u of units)act(u,dt)
units=units.filter(u=>u.hp>0);selected=selected.filter(u=>u.hp>0)
fx=fx.filter(f=>(f.life-=dt)>0)
let live=teams.filter(t=>t.hp||units.some(u=>u.team==t.i))
if(!live.includes(teams[me])||live.length==1){mode='end';hud()
let won=live[0]?.i==me
endStory(won,'战斗用时 '+$('clock').textContent+'　排名第 '+(won?1:live.length+1)+' 名');return}

if(plot&&!story.open&&!document.hidden){
if(chapter==1&&(camps.some(p=>p.owner==me)||owner==me||time>=25))letters()
else if(chapter==2&&(time>=52||live.length<=2)&&time>=34)revelation()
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
function radar(seen){
if(mode!='play')return
let scale=mini.width/W
mc.setTransform(scale,0,0,scale,0,0);mc.drawImage(land,0,0,W,H);mc.fillStyle='#0e182c8f';mc.fillRect(0,0,W,H)
for(let u of units)if(!u.post&&seen(u)){mc.fillStyle=teams[u.team].light;mc.fillRect(u.x-9,u.y-9,18,18)}
for(let p of camps){mc.fillStyle=seen(p)&&p.owner>=0?teams[p.owner].light:'#d5ac67';mc.fillRect(p.x-16,p.y-16,32,32)}
for(let t of teams){
if(seen(t)&&!t.hp)continue
mc.fillStyle=t.light;mc.fillRect(t.x-41,t.y-41,82,82)
mc.strokeStyle=t.i==me&&time-underFire<4?'#ff5638':'#132131';mc.lineWidth=13;mc.strokeRect(t.x-41,t.y-41,82,82)
if(t.i==me){mc.strokeStyle='#fff';mc.lineWidth=9;mc.strokeRect(t.x-59,t.y-59,118,118)}
}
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
let group=selected.length?selected:mine(),count=mine().filter(u=>u.hold).length
$('hold').disabled=!group.length
$('hold').textContent=group.length&&group.every(u=>u.hold)?'H · 解除驻守':'H · 就地驻守'
$('formation').textContent=(selected.length?'已选 '+selected.length+' 人':'机动 '+(mine().length-count))+'　驻守 '+count
$('weather').textContent=sky().icon+' '+sky().label+' · '+sky().effect
$('forecast').textContent=Math.max(1,Math.ceil(changeAt-time))+' 秒后 '+climates[forecast].label
$('home').classList.toggle('danger',time-underFire<5&&!!teams[me].hp)
$('home').textContent=time-underFire<5&&teams[me].hp?'主城受袭':'主城'
$('hud').hidden=mode!='play'
mini.hidden=mode!='play'||cam.k<=fit+.01
}

function castle(t,visible){
let {x,y,i}=t
c.save();c.translate(x,y)
oval(6,5,65,21,'#111a2499')
if(t.hp||!visible){
c.shadowBlur=8;c.shadowColor='#101417aa';c.shadowOffsetY=4
c.drawImage(t.city,-71,-109,142,126);c.shadowBlur=c.shadowOffsetY=0
}else for(let j=-3;j<=3;j++)oval(j*9,Math.cos(j)*6,11,6,'#544939')
let factor=Math.max(1,.84/cam.k);c.translate(0,12);c.scale(factor,factor);c.translate(0,-12);r(-48,12,96,23,'#0f1928ee');r(-48,12,96,1,t.light)
c.fillStyle=t.light;c.font='bold 12px Microsoft Yahei';c.textAlign='center';c.fillText((i==me?'◆ ':'')+names[i]+(visible&&!t.hp?' · 废墟':''),0,28)
if(visible&&t.hp){r(-45,34,90,4,ink);r(-45,34,90*t.hp/t.max,3,t.hp<t.max&&time>=t.healAt-2?'#72ffb9':t.light)}
c.restore()}

let veil=surface(256,256),brush=veil.getContext('2d'),shade=brush.createRadialGradient(128,128,96,128,128,128)
shade.addColorStop(0,'#000');shade.addColorStop(1,'#0000');brush.fillStyle=shade;brush.fillRect(0,0,256,256)
function mist(view){
let g=fog.getContext('2d')
g.globalCompositeOperation='source-over';g.clearRect(0,0,1300,624);g.fillStyle='#09172bbd';g.fillRect(0,0,1300,624)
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
let color=show&&p.owner>=0?teams[p.owner].light:'#ffdf8b'
c.save();c.translate(p.x,p.y);oval(2,9,27,12,'#1a161485')
r(-15,-14,30,26,'#493425');r(-13,-12,26,22,'#e2b474')
r(-5,-5,10,16,'#3a2720');r(-1,-43,3,26,ink)
poly([1,-44,22,-40,1,-32],color,ink,1.5)
poly([-23,-10,0,-32,23,-10],color,ink,2)
poly([0,-32,23,-10,6,-10],'#211a1844')
if(show&&p.progress){r(-24,17,48,5,ink);r(-23,18,46*p.progress/2,3,teams[p.claim].light)}
c.restore()}
function guard(){
poly([-12,8,-10,-6,0,-15,10,-6,12,8,0,13],'#575268',ink,2)
oval(0,-5,11,9,'#bdc7cc');r(-10,-6,20,5,ink);r(-6,-5,4,3,'#ffee72');r(2,-5,4,3,'#ffee72')
poly([-8,1,8,1,7,9,0,14,-7,9],'#916339','#ffe499',2);gem(0,6,3,4,white,'#ffcc4f')}
function draw(ms){
c.save();c.scale(cam.k,cam.k);c.translate(-cam.x,-cam.y)

let z=ms/500;c.drawImage(land,0,0,W,H);if(grid)hexes();let view=eyes(me),seen=p=>mode!='play'||sees(p,view)
for(let j=0;j<22;j++){let y=(j*57+z*14)%H;if(bridges.every(b=>Math.abs(y-b)>30))r(river(y)+Math.sin(j*4)*25,y,2,7,'#afffff88')}

let glow=owner<0||!seen(mid)?'#ffdb58':teams[owner].light
circle(mid.x,mid.y,53,glow,true)
let sy=mid.y-8+Math.sin(z)*4
for(let k=-8;k<=8;k++){let w=[8,6,5,4,3,3,2,1,1][Math.abs(k)]*2;r(mid.x-w,sy+k*2,w*2,2,glow)}
r(mid.x-2,sy-5,4,10,white);r(mid.x-5,sy-2,10,4,white)
for(let q of passes)drawPass(q,z,seen(q));teams.forEach(t=>castle(t,seen(t)));for(let p of camps)outpost(p,seen(p))
if(mode=='play')mist(view)
for(let p of zones.concat(sights))if(p.team==me||p.team!=3&&seen(p)){
let color=teams[p.team].light;oval(p.x,p.y,p.r,p.r,color+'22');circle(p.x,p.y,p.r,color,true)
if(p.team==3)gem(p.x,p.y,6,11,color,white)}


for(let u of units.slice().sort((a,b)=>a.y-b.y)){if(!seen(u))continue
let x=Math.round(u.x),y=Math.round(u.y)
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
for(let f of fx)if(f.ring||seen(f))if(f.tag){c.fillStyle='#fff1af';c.strokeStyle='#451818';c.lineWidth=3;c.font='bold 16px Microsoft Yahei';c.textAlign='center';let y=f.y-20-50*(.85-f.life);c.strokeText(f.tag,f.x,y);c.fillText(f.tag,f.x,y)}else if(f.ring)circle(f.x,f.y,32-f.life*50,white);else for(let i=0;i<6;i++)r(f.x+Math.cos(i*5)*(1-f.life*4)*19,f.y+Math.sin(i*5)*(1-f.life*4)*19,5,5,i%2?white:'#ffb337')
if(aim){for(let p of targets.concat(drag?drag.q:hover)){let a=me==2?76:157;oval(p.x,p.y,a,a,'#fff4b522');circle(p.x,p.y,a,teams[me].light,true)}}
else if(drag){let {p,q}=drag;r(p.x,p.y,q.x-p.x,q.y-p.y,'#e8ffff44');c.strokeStyle=white;c.strokeRect(p.x,p.y,q.x-p.x,q.y-p.y)}c.restore();drawWeather();if(!mini.hidden)radar(seen)
}
function show(title,html,id=-1){applyEnd(id);drag=null;$('title').textContent=title;$('detail').innerHTML=html;$('reset').hidden=mode=='pick';$('reset').style.display=mode=='pick'?'none':'flex';$('back').textContent=mode=='end'?'再战一局':mode=='pick'?'知道了':'继续战斗';panel.showModal();panel.scrollTop=0}
$('help').onclick=()=>show('指挥手册','<p>《唯一置顶》是虚构的恋爱故事。四家 AI 抢全服用户，你选一位搭档争首页。首两次回复可提供战场支援，好感最高的角色进入终章，并列时选择。达到 60 分进入恋爱线。点好感查看战术加分。剧情可关闭或跳过，对话时交战暂停。点「群聊剧场」能和四人接梗，每局有四幕番外。技能、天气和战况也会触发群聊。阅读时交战暂停，结算界面可以回看。结局相册收录不同的胜败插画。四城频道的隐藏邀请需要剧情开启，线索在相册里。</p><p><strong>驻守 H</strong>　框选后驻守，未选时作用于全军。驻守不追击，2 秒后所受普通伤害减少 ⅓。再次按 H 可解除。普通点击只调动机动部队，框选或全选后下达新移动命令也可解除驻守。</p><p><strong>夹击</strong>　同阵营两名士兵在同一敌兵 32 距离以内，夹角至少 120°，触发红色双箭头，伤害提高 50% 并忽略驻守减伤。对城墙和石障无效。</p><p><strong>山口与天气</strong>　点选带金色镐标的石障可拆出新桥路，24 点耐久，破坏永久生效。每 30 秒转换天气。雨天移速降低 20%，浓雾使常规视野缩小 30%，技能侦察不受影响。小地图可点按或拖动。</p><p>滚轮缩放，WASD 或中键移图。触屏可切换「拖动地图」。六座中立哨站各有四名守卫，击败后独占两秒获得视野，主城存活时每 14 秒在哨站增援一人。中立守卫不影响胜负。</p><p>点击地面，机动部队出发。拖出矩形框选部分小兵，再点目标。按住 Shift 点击可派出一半，右键取消选择。</p><p>接近敌军会自动交战。普通士兵有 4 点生命，主城每秒至多承受 4 点伤害。点击敌方城堡发动围攻，主城连续 8 秒未受伤后开始修复，每 2 秒恢复 1 点，受击重新计时。城堡被摧毁后停止产兵，不能自愈。</p><p>山脊与河水无法通行，部队会自动寻找已通行的桥梁。独占中央王座，增援速度翻倍。每方最多 50 名小兵。</p><p>迷雾隐藏敌军，敌方卡片只统计可见人数。主城与部队提供视野。Q 键或技能按钮施放，右键取消。<br>鲸鱼娘「物美价廉(」 · 常驻 1.1 倍产兵。<br>白龙娘「Reset」 · 主城存活时补足 20 人，冷却 75 秒。<br>大小姐「your account is unhold」 · 点选可见敌群，半径 76 内禁锢 4 秒，仍可近战，冷却 22 秒。<br>猫娘「一猫看两岸」 · 连点两处，侦察 12 秒，冷却 24 秒。<br>消灭所有敌方城堡和残兵即可获胜。</p><small style="display:block;letter-spacing:0">四款默认小人为本作新绘，按 CC0 1.0 开放。四张对话头像为本作另绘，导入自定义图集时会改用对应小人。可通过「换小人」导入本地图集。</small>')
$('pause').onclick=()=>show('战斗暂停','<p>战斗用时 '+$('clock').textContent+'</p>')
$('reset').onclick=()=>{panel.close();init()}
$('back').onclick=()=>{panel.close();if(mode=='end'){init();go.click()}}
panel.oncancel=e=>{if(mode=='end')e.preventDefault()}
window.onkeydown=e=>{if(skinPanel.open||story.open||viewer.open||collection.open||feed.open)return;if(!panel.open)keys.add(e.code);if(e.code=='Escape'&&aim&&!panel.open)cancel();if(e.code=='KeyH'&&!e.repeat&&!panel.open)guardToggle();if(e.code=='KeyQ'&&!e.repeat&&!panel.open)$('cast').click();if(e.code=='Space'){e.preventDefault();if(!e.repeat){if(panel.open)$('back').click();else if(mode=='pick')go.click();else $('pause').click()}}}
document.onvisibilitychange=()=>{if(document.hidden&&mode=='play'&&!feed.open&&!collection.open&&!viewer.open&&!panel.open&&!skinPanel.open&&!story.open)$('pause').click()}
let prev=0,last=0
function frame(ms){let dt=Math.min(.08,(ms-prev)/1000);prev=ms
if(!story.open&&!panel.open&&!skinPanel.open&&!viewer.open&&!collection.open&&!feed.open){
let v=dt*550/cam.k;cam.x+=v*(keys.has('KeyD')-keys.has('KeyA'));cam.y+=v*(keys.has('KeyS')-keys.has('KeyW'));clampCam()}
while(dt>0&&!story.open&&!feed.open&&!viewer.open&&!collection.open&&mode=='play'&&!panel.open&&!skinPanel.open){step(Math.min(dt,.025));dt-=.025}
if(ms-last>150){hud();last=ms}draw(ms);requestAnimationFrame(frame)}
/* MOBILE */
go.disabled=true;$('reroll').disabled=true;$('msg').textContent='正在绘制四境…'
function start(){
try{prepare()}catch(error){console.warn(error);for(let t of teams){
for(let b of [t.icon,t.face]){let g=b.getContext('2d');g.fillStyle=t.color;g.fillRect(0,0,b.width,b.height);g.fillStyle='#101a28';g.font='bold '+b.width*.54+'px sans-serif';g.textAlign='center';g.fillText(t.name[0],b.width/2,b.height*.7)}
t.city=surface(160,160);let g=t.city.getContext('2d');g.fillStyle=t.color;g.font='120px serif';g.fillText('♜',12,130)}}
init();go.disabled=false;$('reroll').disabled=false;draw(0);requestAnimationFrame(frame)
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
