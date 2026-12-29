// The Appeal. Each item fits a 100 x 84 pixel grid centred on the origin.
function drawExhibit(g,x,y,width,index,time) {
  if (!(width>0)) return;
  const {round,sin,cos,abs,min,max,PI}=Math;
  const t=time||0, tick=Math.floor(t*8), sway=round(2*sin(t*2.5));
  const ink='#171329', night='#2a2038', umber='#61313a', brown='#934735';
  const copper='#ce7137', rim='#f3a448', gold='#ffce67', butter='#fff0ad';
  const paper='#fff5d5', white='#fffdf0', red='#d52f39', wine='#811635';
  const ice='#8ef3f4', aqua='#2cbcbf', sea='#176282', deep='#19365c';
  const iris='#6b4cc9', lilac='#c599ff', plum='#41286f';

  function box(c,a,b,w,h) { g.fillStyle=c; g.fillRect(a,b,w,h); }
  // Stair-step edges, including diagonals, without a temporary bitmap.
  function path(c,...v) {
    g.beginPath();
    let a=v[v.length-2], b=v[v.length-1];
    g.moveTo(a,b);
    for(let i=0;i<v.length;i+=2) {
      const u=v[i], z=v[i+1], dx=u-a, dy=z-b;
      if(dx && dy) {
        const n=Math.ceil(min(abs(dx),abs(dy))/1.65);
        for(let j=1;j<=n;j++) {
          const m=round(a+dx*(j-.5)/n);
          g.lineTo(m,round(b+dy*(j-1)/n)); g.lineTo(m,round(b+dy*j/n));
        }
      }
      g.lineTo(u,z); a=u; b=z;
    }
    g.closePath(); g.fillStyle=c; g.fill();
  }
  function line(c,w,...v) {
    const off=(w%2)*.5;
    g.beginPath(); g.moveTo(v[0]+off,v[1]+off);
    for(let i=2;i<v.length;i+=2) {
      const a=v[i-2],b=v[i-1],dx=v[i]-a,dy=v[i+1]-b;
      const n=max(1,min(abs(dx),abs(dy)));
      for(let j=1;j<=n;j++) {
        const m=round(a+dx*(j-.5)/n)+off;
        g.lineTo(m,round(b+dy*(j-1)/n)+off);
        g.lineTo(m,round(b+dy*j/n)+off);
      }
      g.lineTo(v[i]+off,v[i+1]+off);
    }
    g.lineWidth=w; g.strokeStyle=c; g.stroke();
  }
  function panel(c,a,b,w,h,k=2) {
    box(c,a+k,b,w-k*2,h); box(c,a,b+k,k,h-2*k); box(c,a+w-k,b+k,k,h-2*k);
  }
  function disc(c,a,b,rx,ry=rx) {
    const u=round(.45*rx),z=round(.45*ry),h=round(.8*rx),v=round(.8*ry);
    box(c,a-u,b-ry,u*2,ry*2);
    box(c,a-h,b-v,h*2,v*2);
    box(c,a-rx,b-z,rx*2,z*2);
  }
  function bolt(a,b) {
    disc(umber,a,b,3); disc(gold,a,b-1,2); box(white,a-1,b-3,2,2);
  }
  function glint(a,b,q) {
    const r=round(2.6+2.1*sin(3*t+q));
    if(r<2)return;
    box(butter,a-r,b,2*r+1,1); box(butter,a,b-r,1,2*r+1);
    box(white,a-1,b-1,3,3);
  }
  function mirror(s) { g.save(); g.scale(s,1); }
  function tideTicket() {
    // Punched blue-green passage ticket, with the weaver's flexible tape.
    panel(ink,-43,-29,83,52,4); panel(sea,-40,-26,77,47,3);
    panel(ice,-40,-26,76,42); panel(aqua,-38,-24,72,38);
    panel(deep,-36,-22,49,34); panel('#116686',-34,-20,45,30);
    box('#318fa3',-32,-18,41,13);
    for(let i=-22;i<14;i+=6) box(deep,16,i,2,3);
    for(let i=-20;i<11;i+=5) box(sea,38,i,3,2);
    for(const a of [-40,37]) {
      disc(ink,a,-5,4,5); disc(night,a,-5,2,3);
    }
    box(ink,21,-20,11,9); box(gold,22,-19,9,7);
    box(white,23,-18,5,2);
    for(let i=0;i<5;i++) box(deep,22+i*2,-8,1,i%2?11:15);
    const u=round(sin(3*t));
    g.save(); g.translate(0,u);
    path(ink,-30,-3,7,-3,1,6,-24,6);
    path(paper,-28,-2,4,-2,0,2,-25,2);
    box(wine,-23,2,23,3); box(butter,-22,-8,21,6);
    box(gold,-18,-12,12,4); box(red,-13,-16,5,5); box(ink,-14,-16,7,2);
    for(let i=0;i<4;i++) box(deep,-20+i*5,-7,3,3);
    g.restore();
    for(let j=0;j<4;j++) {
      const a=-32+10*j;
      line(ice,2,a,6+u,a+4,8,a+9,6-u);
    }
    for(let i=0;i<3;i++){
      const b=(i+tick%3)%3;
      box(b===2?'#ffffff66':paper,-8+4*b,-18-b*3,3+b,2);
    }
    path(ink,-43,19,-12,22,23,13,33,27,-10,37,-44,32);
    path(gold,-41,21,-12,24,24,15,30,25,-10,34,-41,30);
    for(let j=0;j<14;j++) {
      const a=-39+5*j,b=round(a<-12?22+(a+39)/10:25-(a+12)/4);
      box(j%4?brown:wine,a,b,1,j%4?4:7);
    }
    disc(ink,29,21,16,15); disc(brown,29,21,14,13);
    disc(gold,29,18,13,12); disc(copper,29,18,10,9);
    disc(butter,29,18,8,7); disc(umber,29,18,5,4); box(gold,29,16,8,2);
    glint(20,10,0);
  }
  function operaFan() {
    // The silk drop swings below the brass pivot.
    line(ink,5,0,20,4+sway,29,13+2*sway,32);
    line(gold,2,0,20,4+sway,29,13+2*sway,32);
    panel(wine,10+2*sway,30,15,9);
    box(red,13+2*sway,30,13,5); box(gold,11+2*sway,30,3,8);
    const tips=[[-45,-7],[-37,-20],[-27,-29],[-14,-34],[0,-37],
                [14,-34],[27,-29],[37,-20],[45,-7]];
    path(ink,0,25,-48,-5,-40,-22,-28,-32,0,-40,28,-32,40,-22,48,-5);
    for(let j=0;j<8;j++) {
      const [a,b]=tips[j], [u,v]=tips[j+1];
      path(j%2?'#ae2437':'#ed4542',0,21,a,b,u,v);
      path(j%2?copper:gold,0,22,round(a*.51),round((b+22)/2),
           round(u*.51),round((v+22)/2));
      line(gold,2,a,b,u,v);
      line(umber,1,a,b,0,22);
    }
    for(const s of [-1,1]){
      mirror(s);
      line(ink,5,0,22,45,-6); line(rim,3,0,21,44,-7);
      line(butter,1,0,20,42,-7);
      path(ink,0,-29,12,-26,17,-17,13,-3,6,6,0,9);
      path(paper,0,-27,10,-24,14,-17,11,-5,5,4,0,6);
      path(ink,1,-10,4,-16,12,-21,10,-12,5,-9);
      box(gold,5,-14,4,tick%31===30?1:3);
      path(red,1,-8,5,-7,10,-10,7,-4,3,-3);
      path(gold,21,-21,25,-17,21,-13,17,-17);
      g.restore();
    }
    path(red,-4,-23,0,-26,4,-23,0,-12); box(ink,-4,0,8,3);
    disc(ink,0,20,6); disc(gold,0,20,4); disc(brown,0,20,2);
    glint(-29,-27,1);
  }
  function tripod() {
    const patina='#538d7e', bronze='#986239', shadow='#304c4e';
    box(ink,-6,11,12,20); box(bronze,-3,15,6,13); box(shadow,-6,28,12,4);
    for(const s of [-1,1]) {
      mirror(s);
      line(ink,11,15,-17,15,-32,27,-32,27,-14);
      line(bronze,7,15,-17,15,-32,27,-32,27,-14);
      line(gold,2,13,-19,13,-34,28,-34,28,-17);
      line(ink,12,16,10,22,30,24,31);
      line(bronze,8,16,10,22,30,24,31);
      line(patina,3,18,13,24,29); box(gold,17,33,10,2);
      g.restore();
    }
    path(ink,-35,-17,35,-17,32,6,22,18,0,23,-22,18,-32,6);
    path(bronze,-32,-15,32,-15,29,5,20,15,0,20,-20,15,-29,6);
    path(shadow,-30,-10,30,-10,24,6,13,12,0,16,-19,11,-27,5);
    for(const s of [-1,1]) {
      mirror(s);
      line(patina,4,3,-8,8,-3,19,-4,23,-8);
      line(rim,2,4,2,13,7,21,0,17,-1);
      line(gold,2,2,12,9,9,16,12,24,7);
      box(gold,11,-2,5,4); box(ink,12,-1,3,3);
      g.restore();
    }
    path(gold,-3,-7,3,-7,2,8,0,11,-2,8);
    disc(ink,0,-16,37,9); disc(patina,0,-17,35,7);
    disc(ink,0,-18,30,5); disc(shadow,0,-17,25,3);
    box(gold,-27,-12,54,2); box(butter,-27,-14,17,2);
    line(ink,3,25,-30,31,-23,34,-4); line(copper,1,25,-30,31,-23,34,-4);
    g.save(); g.translate(34,-6); g.transform(1,0,sway/25,1,0,0);
    path(ink,-10,5,-4,-2,4,-2,10,5,10,31,-10,31);
    path(paper,-8,6,-3,0,3,0,8,6,8,29,-8,29);
    box('#dfaa65',-8,26,16,3); disc(brown,0,5,3); disc(ink,0,5,1);
    g.restore(); glint(-22,-34,2);
  }
  function phonograph() {
    // The horn flares toward the viewer; a highlight travels with the disc.
    line(ink,13,25,10,25,-6,15,-14,3,-14);
    line(copper,9,25,10,25,-6,15,-14,3,-14);
    line(gold,3,23,8,23,-5,14,-12,2,-12);
    path(ink,-21,2,-34,-30,-10,-39,16,-18,22,-10,14,-4);
    path(copper,-16,0,-32,-29,-11,-35,15,-17,18,-10,12,-7);
    path(gold,-23,-25,-12,-35,15,-15,13,-12);
    path(brown,-12,-7,10,-10,16,-7,-3,-3);
    const bell=[[-38,-26],[-32,-35],[-22,-38],[-11,-36],[-3,-28],
                [-2,-17],[-7,-7],[-16,-2],[-27,-4],[-36,-12]];
    disc(ink,-20,-20,21,21);
    for(let i=0;i<10;i++) {
      const [a,b]=bell[i],[u,v]=bell[(i+1)%10];
      path(i%2?copper:brown,-17,-18,a,b,u,v); line(gold,3,a,b,u,v);
    }
    disc(umber,-17,-18,10,9); disc(ink,-15,-17,6,6);
    line(butter,2,-33,-34,-22,-38,-12,-36);
    panel(ink,-39,7,76,29,4); panel(brown,-36,10,70,22,2);
    box(umber,-33,18,63,9); box(gold,-35,29,68,2);
    box(copper,-38,11,74,4); box(butter,-35,11,68,2);
    for(let a=-17;a<=14;a+=5) box(ink,a,19,3,7);
    bolt(-28,23); bolt(25,23);
    disc(ink,-5,8,28,8); disc('#4e435c',-5,6,27,7); disc(ink,-5,5,25,6);
    disc(red,-5,5,9,4); box(butter,-6,3,3,3);
    const a=round(16*cos(t*4)),b=round(4*sin(t*4));
    box('#a1adc6',a-8,b+4,7,2);
    line(ink,5,25,0,15,0,8,6); line(gold,2,25,-1,15,-1,8,5);
    line(ink,5,34,22,41,22,41,28); line(rim,3,34,22,41,22,41,28);
    panel(gold,38,26,9,5,1); glint(-31,-35,0);
  }
  function umbrella() {
    // The raised edge shows the bamboo ribs under the blue oiled paper.
    line(ink,9,0,-34,0,30,-6,35,-13,32,-13,27);
    line(copper,5,0,-34,0,30,-6,35,-13,32,-13,27);
    line(gold,1,-1,-32,-1,29,-7,34);
    path(ink,-47,0,-37,-15,-18,-28,0,-34,22,-28,40,-14,47,1,
         36,9,13,13,-12,13,-35,9);
    path('#302550',-44,0,0,-13,44,0,34,7,14,11,-14,11,-34,7);
    const tips=[[-44,0],[-35,-4],[-20,-7],[0,-8],[20,-7],[35,-4],[44,0]];
    for(let j=0;j<6;j++) {
      const [a,b]=tips[j],[u,v]=tips[j+1];
      const z=[-36,-26,-10,10,26,36][j],q=[-14,-22,-30,-30,-22,-14][j];
      path(j%2?'#4656ab':'#30418f',0,-32,z,q,u,v,a,b);
      line('#a8b7ff',1,0,-32,a,b);
      line(butter,2,a,b,u,v);
    }
    for(const a of [-42,-29,-15,15,29,42]) {
      const b=abs(a)>38?0:abs(a)>20?-4:-7;
      line(copper,2,a,b,0,9);
      line(gold,1,a,b,0,7); box(butter,a-1,b-1,3,3);
    }
    box(ink,-4,6,8,7); box(gold,-3,7,6,4);
    for(const a of [-18,11,25]) {
      const b=a===25?-12:-17;
      box(paper,a-1,b-3,2,7); box(paper,a-3,b-1,7,2); box(red,a-1,b-1,3,3);
    }
    panel(ink,-5,-38,10,7); box(gold,-3,-36,6,3);
    const u=31+sway;
    line(ink,3,31,1,u,16); line(gold,1,31,1,u,16);
    disc(gold,u,15,3); panel(wine,u-4,18,8,14); box(red,u-3,18,4,12);
    box(rim,u-4,20,8,2);
    for(let j=0;j<4;j++) {
      const b=-36+(tick*2+j*7)%18,a=(j%2?1:-1)*(34+4*j);
      line(ice,2,a,b,a-2,b+5);
    }
    glint(-32,-4,3);
  }
  function dossier() {
    // A continuous folded petition escapes from beneath its seal.
    const lift=sway;
    path(ink,-34,-12,27,-12,37,14,43,21,41,32,9,37,-30,34,-41,25);
    path('#bc7143',-31,4,34,7,40,20,37,30,8,34,-28,31,-38,24);
    for(let j=0;j<4;j++) {
      const a=j%2?4:-4,b=26-j*5;
      path(umber,-33+a,b-3,33+a,b-3,37+a,b+3,-34+a,b+4);
      path('#f7c37f',-33+a,b-4,33+a,b-4,36+a,b+2,-35+a,b+2);
      box(paper,-31+a,b,60,2);
    }
    panel(ink,-35,-33,69,54,3); panel('#d8995a',-32,-30,63,48);
    box(paper,-29,-26,56,41); box('#edc280',21,-25,6,40);
    for(let i=0;i<6;i++) {
      const b=-19+i*5;
      box('#ab7253',-23,b,36+i%3*4,1); box('#e6b867',-24,b+1,18,1);
    }
    path(ink,-40,-29,-35,-37,-27,-37,34,-34,39,-29,35,-21,-31,-21);
    path(butter,-38,-29,-34,-35,-28,-35,33,-32,36,-29,33,-24,-31,-24);
    disc(brown,-32,-29,6); disc(gold,-32,-29,4); disc(umber,-32,-29,2);
    box(white,-25,-32,49,3); box(copper,29,-32,4,8);
    box(wine,-7,-35,13,55); box(red,-5,-35,6,55); box('#ff7a59',-4,-32,2,19);
    box(wine,-32,-5,64,10); box(red,-32,-4,62,5);
    path(ink,2,4,16,3,33,18+lift,22,19+lift,17,27+lift);
    path(red,5,4,15,5,29,17+lift,21,17+lift,17,23+lift);
    disc(ink,1,3,15,15); disc(wine,0,1,14,14); disc(red,0,0,12);
    disc('#ff7054',-1,-2,9); disc('#ae1d31',0,-1,8);
    path(gold,-6,-5,-2,-2,0,-7,3,-2,6,-5,5,3,-5,3);
    box(butter,-4,4,8,1); glint(-8,-9,2);
  }
  function portrait() {
    path(ink,18,4,24,4,42,33,29,33); path(brown,22,8,39,31,32,31);
    panel(ink,-35,-38,70,76,4); panel(brown,-32,-35,64,70);
    box(gold,-30,-33,60,65); box(butter,-29,-32,2,61);
    panel(umber,-26,-29,52,58); box('#f9d096',-23,-26,46,52);
    box('#ad836b',-21,-24,42,47); box('#775561',-21,6,42,17);
    box('#e9c084',-21,8,42,2); box('#e9c084',-21,13,42,1);
    // Old captain: brass cap badge, single eye patch and a grey beard.
    path(ink,-21,23,-21,16,-12,11,-5,9,6,9,21,16,21,23);
    path('#7d5450',-16,23,-16,15,-6,11,0,22,7,11,16,16,16,23);
    panel(ink,-13,-13,26,27,4); panel('#b6754f',-11,-11,22,22,3);
    box('#efb775',-10,-8,15,14);
    path(paper,-11,2,-7,6,-1,5,5,6,11,1,9,12,1,18,-8,13);
    line('#ad8062',2,-6,9,0,11,5,9);
    box(ink,-8,-3,4,3); box(white,-7,-3,1,1);
    line(ink,2,-9,-11,5,-3,12,-5); disc(ink,6,-2,6,5);
    box('#655068',4,-5,4,2);
    path(ink,-15,-10,-17,-17,-11,-22,7,-22,17,-17,15,-11,8,-7,-12,-7);
    path(paper,-14,-16,-9,-20,8,-20,14,-16,12,-13,-12,-13);
    box(copper,-13,-12,26,2); disc(gold,0,-15,3); box(umber,-1,-16,2,3);
    for(const s of [-1,1]) {
      mirror(s);
      for(const b of [-31,30]) bolt(28,b);
      line(umber,1,21,-26,16,-19,19,-17,16,-11);
      g.restore();
    }
    path('#7554ad',-34,19,-29,16,-13,33,-18,37);
    line(lilac,2,-31,19,-16,34);
    // A glass reflection walks along the top brass bevel.
    const a=(tick*2)%56-28;
    box(white,a,-34,5,2); glint(27,-31,0); glint(-27,30,3);
  }
  function receiver() {
    // A fluted purple conch fitted with a brass tuning dial and signal meter.
    path(ink,-45,21,-31,8,-28,-8,-17,-16,-17,-30,-9,-24,
         2,-35,8,-26,22,-29,22,-19,33,-11,38,4,32,20,17,30,-6,33,-27,30,-41,34);
    path(plum,-41,22,-29,10,-25,-6,-13,-14,-14,-25,-8,-19,
         1,-30,7,-21,19,-26,19,-17,30,-9,34,5,29,17,14,27,-7,30,-28,26,-39,31);
    path(iris,-37,23,-27,13,-20,-2,-7,-16,7,-20,24,-12,31,-1,18,16,-12,24);
    path('#7774ed',-29,18,-26,-4,-15,-12,3,-17,8,-11,-14,7);
    for(let j=0;j<4;j++) {
      const a=-32+j*7,b=9-j*7;
      line(deep,4,a,b,a+5,b+9,a+4,22);
      line(lilac,2,a-1,b+1,a+4,b+8,a+3,17);
    }
    line(ice,2,-17,-16,-10,-20,-1,-18,5,-23,17,-24);
    disc(ink,13,3,23,24); disc(gold,13,2,21,22);
    disc(lilac,12,1,19,20); disc(iris,13,3,17,18);
    disc(plum,13,4,14,15); disc(deep,15,4,11,12);
    line('#e3c9ff',3,0,-7,8,-13,18,-12,25,-4,26,6,21,13,11,14,6,9,6,2,11,-2,16,0,16,5,13,6);
    bolt(13,4);
    panel(ink,-32,18,41,17,3); panel(copper,-30,20,37,13);
    box(night,-27,22,22,8);
    for(let j=0;j<5;j++) {
      const h=round(4+2.5*sin(t*5+j*1.7));
      box(j<3?ice:gold,-25+j*4,29-h,2,h);
    }
    bolt(1,26);
    for(let j=0;j<3;j++) {
      const a=28+j*5,b=-23-3*j;
      line((tick>>1)%3===j?white:ice,2,a,b,a+4,b+3,a+6,b+9);
    }
    glint(1,-14,2);
  }
  g.save(); g.translate(x,y); g.scale(width/100,width/100);
  g.lineJoin='miter'; g.lineCap='butt';
  panel('#080b2240',-39,33,78,6,3); panel('#08051c52',-31,33,62,4);
  switch(index) {
    case 0: tideTicket(); break;
    case 1: operaFan(); break;
    case 2: tripod(); break;
    case 3: phonograph(); break;
    case 4: umbrella(); break;
    case 5: dossier(); break;
    case 6: portrait(); break;
    case 7: receiver(); break;
  }
  g.restore();
}
