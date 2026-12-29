// Four Cities League. The cup occupies a 100 x 104 box about its centre.
function drawLeagueCup(g,x,y,width,t,color) {
  if (!(width>0)) return;
  const now=t||0, {sin,PI}=Math;
  const ink='#22182a', bronze='#834021', honey='#e8962f', gold='#ffd675';
  const sun='#fff3b0', white='#fffdea', navy='#14253e';
  const silk=color ? (color[0]==='#'?color:'#'+color) : '#398be2';
  const jewels=['#219dff','#e9ffff','#ff493d','#bb71ff'];

  function paint(fill,edge,w) {
    if(fill) { g.fillStyle=fill; g.fill(); }
    if(edge) { g.lineWidth=w||1; g.strokeStyle=edge; g.stroke(); }
  }
  function shape(points,fill,edge,w) {
    g.beginPath(); g.moveTo(points[0],points[1]);
    for(let j=2;j<points.length;) {
      const a=points[j++];
      if(typeof a==='number') g.lineTo(a,points[j++]);
      else if(a.length===4) g.quadraticCurveTo(...a);
      else g.bezierCurveTo(...a);
    }
    if(fill) g.closePath();
    paint(fill,edge,w);
  }
  function line(points,edge,w) { shape(points,null,edge,w); }
  function oval(a,b,rx,ry,fill,edge,w) {
    g.beginPath(); g.ellipse(a,b,rx,ry,0,0,PI*2); paint(fill,edge,w);
  }
  function grad(a,b,c,d,...palette) {
    const f=g.createLinearGradient(a,b,c,d);
    palette.forEach((v,i)=>f.addColorStop(i/(palette.length-1),v));
    return f;
  }
  function gilt(r) {
    return grad(-r,0,r,0,'#985021','#ec9827','#fff5b3','#ffd467','#d87618','#82391d','#f6b945');
  }
  function flare(a,b,phase) {
    const q=Math.max(0,sin(now*2.35+phase));
    if(q<.3) return;
    const r=1+3.5*q*q*q;
    shape([a,b-r,a+.2*r,b-.19*r,a+.84*r,b,a+.2*r,b+.19*r,
           a,b+r,a-.2*r,b+.19*r,a-.84*r,b,a-.2*r,b-.19*r],white);
  }
  function gem(a,b,c) {
    g.save(); g.translate(a,b);
    shape([-4.6,0,0,-4.8,4.6,0,0,4.8],sun,bronze,1.1);
    shape([-3.3,0,0,-3.5,3.3,0,0,3.5],c,ink,.85);
    shape([-3,0,0,0,0,-3.2],'#ffffffac');
    shape([0,0,3,0,0,3.2],'#2e113955');
    oval(-.6,-1.2,.8,.65,white); g.restore();
  }
  function side(s) {
    g.save(); g.scale(s,1);
    const k=sin(now*2.65+s*.75), q=sin(now*2.65+s*.75-.9);
    // Swallowtail ribbons threaded around the handles.
    const ribbon=[32,-21,[47,-14,36,2,47+1.5*k,13+3*q],
                  39+k,11+3*q,34+k,20+3*q,[27,6,38,-4,28,-15]];
    shape(ribbon,silk,ink,1.9);
    shape(ribbon,grad(31,-17,44,15,'#1215309e','#ffffff46','#0c12384f','#ffffff20'));
    line([34,-17,[42,-8,35,2,44+k,11+3*q]],sun,1.2);
    line([31,-12,[37,-3,30,6,34+k,15+3*q]],gold,1.1);
    shape([35,-19,[46,-12,43,-3,48,0],[39,3,37,-7,35,-10]],silk,ink,1.35);
    // Curled handle. The dark continuous contour survives at 90 px.
    const handle=[23,-25,[35,-38,45,-32,42,-22],
                  [39,-12,28,-13,27,-4],[26,1,20,4,17,0]];
    line(handle,ink,7.5); line(handle,bronze,5.5);
    line(handle,grad(23,-34,39,3,sun,honey,gold,'#9c4622'),3.8);
    line([25,-26,[36,-36,44,-32,42,-24]],white,1.15);
    line([40,-20,[35,-13,27,-15,26,-5]],sun,1.35);
    oval(34,-16,4.8,3.8,silk,ink,1.4);
    line([31,-18,36,-15],gold,1.35);
    g.restore();
  }
  function base() {
    oval(0,47,29,4,'#0909225c');
    shape([-27,40,-22,34,22,34,27,40,27,45,22,48,-22,48,-27,45],
          gilt(27),ink,2);
    shape([-25,40,-20,32,20,32,25,40,20,44,-20,44],navy,ink,1.6);
    line([-25,41,-20,45,20,45,25,41],sun,1.25);
    shape([-20,32,-17,26,17,26,20,32,18,36,-18,36],
          grad(-20,0,20,0,'#1f263d','#4c5571','#121834'),ink,1.8);
    line([-18,33,18,33],honey,1.8);
    shape([-13,35,13,35,11,43,-11,43],gilt(13),ink,1.2);
    shape([-8,37,8,37,5,41,-5,41],silk,bronze,1);
    for(const s of [-1,1]) {
      oval(17*s,39,1.4,1.4,gold,bronze,.6);
      line([19*s,35,22*s,41],gold,1.25);
    }
    shape([-8,7,[-4,18,-8,24,-18,26],[-14,32,14,32,18,26],
           [8,24,4,18,8,7]],gilt(14),ink,1.8);
    line([-13,26,[-5,29,14,26]],sun,1.4);
    oval(0,17,9,3.5,gilt(9),bronze,1.5);
    oval(0,14,7,2.2,gilt(7),bronze,1);
  }
  g.save(); g.translate(x,y); g.scale(width/100,width/100);
  g.lineJoin=g.lineCap='round';
  side(-1); side(1); base();
  // Raised flutes on the belly catch the light from the upper left.
  shape([-29,-36,[-26,-12,-23,3,-6,11],[-3,13,3,13,6,11],
         [23,3,26,-12,29,-36]],gilt(29),ink,2.4);
  for(const s of [-1,1]) {
    g.save(); g.scale(s,1);
    shape([22,-22,[21,-8,17,0,7,7],[19,2,24,-9,25,-22]],
          s<0?'#fff6b993':'#6121227a');
    line([19,-19,[18,-6,14,2,7,7]],s<0?white:gold,1.45);
    line([25,-20,[25,-7,17,3,8,8]],bronze,1.35);
    g.restore();
  }
  // Heavy rolled rim above a frieze of the four city colours.
  shape([-30,-37,30,-37,29,-24,[0,-17,-29,-24]],
        gilt(30),ink,1.6);
  shape([-27,-33,27,-33,26,-25,[0,-20,-26,-25]],navy,bronze,1.3);
  for(let j=0;j<4;j++) gem(-18+12*j,-27-(j===0||j===3?1:0),jewels[j]);
  oval(0,-37,32,6.8,gilt(32),ink,2);
  oval(0,-37.5,28,4.3,grad(0,-42,0,-34,'#4b2130','#aa5425','#ffb63f'),bronze,1);
  line([-28,-36,[-16,-31,14,-31,28,-36]],sun,1.4);
  // The winner's enamel badge and crown.
  oval(0,-7,14.3,14.8,gilt(15),bronze,1.4);
  oval(0,-7,11.9,12.3,silk,ink,1.35);
  oval(0,-7,11.6,12,grad(-7,-18,6,3,'#ffffff4c','#080e390d','#11082c63'));
  shape([-8,-11,-4,-8,0,-14,4,-8,8,-11,6,-3,-6,-3],
        gold,ink,1.6);
  line([-6,-2,6,-2],sun,1.5);
  shape([-2,-7,0,-10,2,-7,0,-5],bronze);
  for(const a of [-8,0,8]) oval(a,a===0?-14:-11,1.35,1.35,sun,bronze,.5);
  flare(-21,-41,1.6); flare(18,-27,3.6); flare(-9,-16,.2); flare(15,26,4.8);
  g.restore();
}
