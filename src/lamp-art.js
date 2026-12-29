function drawForecastVane(g,x,y,w,weather,t,fill=0,claimed=false){
if(!(w>0))return;
const a='#171c30',b=claimed?'#ffe36d':'#d58a3e',c='#fff2af',
d=['#ffca42','#66deff','#e4ddff'][weather]||c,
e=['#794022','#16446c','#484765'][weather]||a,
m=w<45,r=Math.sin((t||0)*3)*3;
function P(f,...v){
g.beginPath();g.moveTo(v[0],v[1]);
for(let i=2;i<v.length;i+=2)g.lineTo(v[i],v[i+1]);
if(f){g.closePath();g.fillStyle=f;g.fill()}
g.strokeStyle=a;g.lineWidth=m?4:2;g.stroke()
}
function L(x,y,u,v,f,z){
g.beginPath();g.moveTo(x,y);g.lineTo(u,v);
g.strokeStyle=f;g.lineWidth=z;g.stroke()
}
function O(x,y,r,f){
g.beginPath();g.arc(x,y,r,0,6.284);g.fillStyle=f;g.fill()
}
g.save();g.translate(x,y);g.scale(w/100,w/100);
g.lineCap=g.lineJoin='round';
P('#613727',-38,-4,-34,-15,-26,-46,27,-46,35,-15,39,-4);
L(-31,-9,-23,-44,b,5);L(30,-9,23,-44,b,5);
L(0,-103,0,-139,a,8);L(-1,-104,-1,-140,b,4);
P(d,-46,-130+r,-23,-118,-23,-134,-46,-141+r,-38,-134+r);
L(-24,-129,32,-129,a,7);L(-24,-130,32,-130,b,3);
P(b,24,-139,47,-129,24,-119,29,-129);
O(0,-140,5,b);O(-1,-141,2,c);
P(b,-33,-98,32,-98,30,-40,23,-32,-25,-32,-32,-41);
P(e,-26,-95,25,-95,23,-42,-24,-42);
P('#664031',-40,-98,-15,-110,0,-121,17,-110,40,-98,29,-93,-30,-93);
L(-37,-99,36,-99,b,5);L(-34,-100,1,-119,c,2);
if(!m){
L(-29,-91,-27,-42,c,2);
L(28,-91,26,-42,'#894425',2);
L(-20,-90,15,-90,'#ffffff55',2);
for(let i=-20;i<=20;i+=10)O(i,-36,2,c)
}
if(weather===0){
for(let i=0;i<8;i++){
let u=Math.cos(i*.7854),v=Math.sin(i*.7854);
L(15*u,-68+15*v,20*u,-68+20*v,d,4)
}
O(0,-68,12,d);O(-3,-71,6,c)
}else if(weather===1){
O(-10,-76,7,c);O(0,-80,10,c);O(10,-76,7,c);
L(-12,-73,12,-73,c,7);
for(let j=-1;j<=1;j++)L(j*12+3,-63+r*.4,j*12-3,-51+r*.4,d,5)
}else{
for(let j=-1;j<=1;j++){
let q=j?r:-r;
L(-17+q,-68+12*j,16+q,-68+12*j,d,6)
}
}
P(b,-37,-30,36,-30,40,-8,30,-3,-31,-3,-40,-8);
P(a,-30,-25,30,-25,30,-9,-30,-9);
for(let i=0;i<3;i++){
let u=i*19-19,z=Math.max(0,Math.min(1,fill*3-i));
O(u,-17,7,'#574138');
if(z||claimed){O(u,-17,claimed?7:7*Math.sqrt(z),claimed?c:d);
if(!m)O(u-2,-19,2,c)}
}
g.restore()
}
