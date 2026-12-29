// Eight royal standards. The x,y anchor is the base of the pole.
function drawCourtBanner(g,n,x,y,w,t=0){
  if(!(w>0)||!Number.isInteger(n)||n<0||n>7)return
  const small=w<30,k=n>>1,A='#291d30',B='#ffc65c',C='#fff0b1'
  const [base,shade,accent]=[
    ['#1674b7','#133568','#8aedff'],['#fff4dc','#b5cedd','#246278'],
    ['#b82d37','#621d32','#ffbe42'],['#793ab9','#362766','#f4baff']
  ][k]
  const F=k===1?'#20506a':C
  const d=Math.sin(t*2.3+n)*3
  function paint(f,e,z){
    if(f){g.fillStyle=f;g.fill()}
    if(e){g.strokeStyle=e;g.lineWidth=z||1;g.stroke()}
  }
  function P(a,f,e,z){
    g.beginPath();g.moveTo(a[0],a[1])
    for(let j=2;j<a.length;){
      const b=a[j++]
      if(typeof b==='number')g.lineTo(b,a[j++])
      else if(b.length===4)g.quadraticCurveTo(...b)
      else g.bezierCurveTo(...b)
    }
    if(f)g.closePath();paint(f,e,z)
  }
  function L(a,c=F,z=3){P(a,null,c,z)}
  function O(a,b,r,h,f,e,z){
    g.beginPath();g.ellipse(a,b,r,h,0,0,Math.PI*2);paint(f,e,z)
  }
  function S(a,b,r,c=C){
    P([a,b-r,a+r*.24,b-r*.23,a+r,b,a+r*.24,b+r*.23,
       a,b+r,a-r*.24,b+r*.23,a-r,b,a-r*.24,b-r*.23],c)
  }
  function M(s){g.save();g.scale(s,1)}
  function H(a,b,...cs){
    const q=g.createLinearGradient(a,0,b,0)
    cs.forEach((c,i)=>q.addColorStop(i/(cs.length-1),c));return q
  }
  g.save();g.translate(x,y);g.scale(w/100,w/100)
  g.lineJoin=g.lineCap='round'
  L([0,-134,0,-3],A,small?8:6)
  L([-.7,-134,-.7,-3],B,small?4:2.7)
  P([0,-145,6,-136,0,-128,-6,-136],B,A,2)
  if(!small)S(0,-136,4)
  L([-45,-124,45,-124],A,small?9:7)
  L([-45,-125,45,-125],B,small?4:3)
  for(const s of [-1,1]){
    O(45*s,-124,4,4,B,A,1.8)
    if(!small){
      L([s*41,-121,s*(42+d*.4),-102],B,1.5)
      P([s*42,-106,s*46,-92,s*39,-94],B,A,1)
    }
  }
  const foot=[
    [31,-36,0,-19,-31,-36],
    [32,-25,0,-40,-32,-25],
    [32,-34,19,-28,0,-23,-19,-28,-32,-34],
    [31,-22,14,-36,0,-23,-14,-36,-31,-22]
  ][k]
  g.save();g.transform(1,0,d/100,1,d*1.2,0)
  const cloth=[-34,-120,34,-120,...foot]
  P(cloth,small?base:H(-34,34,shade,base,base,shade),A,small?5:2.6)
  P(cloth,null,B,small?2.5:1.5)
  if(!small){
    g.save();g.clip()
    for(let i=-24;i<=24;i+=16)
      P([i,-120,i+7,-120,i+2+d,-20,i-4,-20],'#ffffff0d')
    for(const s of [-1,1]){
      M(s);L([29,-117,27,-41],B,1.4)
      for(let j=0;j<5;j++)O(28,-108+j*14,1,1,C)
      g.restore()
    }
    g.restore()
    for(const a of [-25,0,25]){
      P([a-4,-128,a+4,-128,a+4,-114,a,-110,a-4,-114],shade,A,1.2)
      O(a,-116,2,2,B)
    }
    L([-23,-104,0,-110,23,-104],B,1.4)
    S(0,-105,3,B);S(0,-42,4,B)
  }
  g.translate(0,-75)
  if(small)g.scale(1.12,1.12)
  const z=small?4:2.7
  if(n===0){
    P([-15,-6,0,-18,15,-6,15,14,-15,14],F,A,1.8)
    P([-20,-5,0,-22,20,-5,14,-5,0,-15,-14,-5],B,A,1.2)
    P([-6,14,-6,0,6,0,6,14],shade)
    if(!small)for(const s of [-1,1]){
      M(s);L([12,21,[25,9,21,-13]],B,1.6)
      for(let j=0;j<4;j++){
        const b=11-j*6
        P([20,b,[15,b-3,16,b-7],[21,b-5,20,b]],B)
        P([21,b,[26,b-2,26,b-7],[21,b-5,21,b]],C)
      }
      g.restore()
    }
  }else if(n===1){
    P([-22,-2,22,-2,[15,17,0,16],[-15,17,-22,-2]],F,A,2)
    O(0,-2,22,5,B,A,1.6);O(0,-3,17,2.7,C)
    L([-12,20,[0,15,12,20]],accent,z)
    P([-2,-8,[-5,-19,-18,-15,-20,-23],[-10,-24,-2,-21,0,-17],
       [6,-24,13,-24,20,-23],[18,-15,6,-19,2,-8]],accent,A,1.4)
    if(!small)L([-13,5,[0,12,13,5]],base,2)
  }else if(n===2){
    P([-18,-15,10,-15,10,17,-18,17],F)
    for(const b of [-15,17])L([-20,b,12,b],B,5)
    P([-5,12,[2,-15,22,-24],[23,-4,10,4],11,-2,4,8],base,F,2)
    L([-11,19,17,-16],B,z)
    if(!small)for(let j=0;j<3;j++)L([-14,-8+j*6,-5,-8+j*6],base,1.5)
  }else if(n===3){
    P([-20,-3,-5,-4,[9,-6,17,-19],17,12,[6,3,-8,3],-20,3],B,F,2.5)
    O(18,-3,5,17,F);O(19,-3,2.4,12,B)
    L([-12,3,[-16,22,4,22,3,3]],F,z)
    if(!small)S(-10,-13,6,accent)
  }else if(n===4){
    L([0,-20,0,17],F,z);L([-13,18,13,18],F,z)
    L([-19,-10,0,-15,19,-10],B,z)
    O(0,-15,4,4,B,A,1)
    for(const s of [-1,1]){
      M(s);L([7,5,15,-10,23,5],F,small?2.6:1.4)
      P([5,4,25,4,[15,19,5,4]],B);g.restore()
    }
  }else if(n===5){
    for(const s of [-1,1]){
      M(s)
      L([-14,14,15,-17],A,8);L([-14,14,15,-17],s>0?B:C,5)
      P([-11,10,-20,21,-10,18,-6,15],F,A,1.2)
      L([11,-17,16,-12],accent,3);g.restore()
    }
    if(!small)S(0,-20,5)
  }else if(n===6){
    P([-21,-11,-14,-11,-9,-20,-3,-12,6,-12,13,-20,17,-11,
       22,-11,22,15,-21,15],F,A,2)
    O(0,2,12,12,shade,B,2.2);O(0,2,7,7,accent);S(-2,0,5)
    if(!small)O(16,-6,2,2,shade)
  }else{
    P([-15,13,[-17,6,-7,-4,0,-4],[7,-4,17,6,15,13],
       [11,21,3,14,0,15],[-4,14,-12,21,-15,13]],F)
    for(const a of [-16,-6,6,16])O(a,Math.abs(a)>10?-6:-13,4,6,F)
    S(-18,-20,5,B);S(17,18,6,B)
  }
  g.restore();g.restore()
}
