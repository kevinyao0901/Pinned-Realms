// The Last Backup — render once to the level's backing canvas at its chosen DPR.
function drawEmbersTerrain(g, teamColor) {
  const W=900, H=600, pi=Math.PI, {sin,cos}=Math, team=teamColor || '#60d4ef';
  const routes=[
    [[94,320],[196,151],[434,151],[677,151],[817,320]],
    [[94,320],[279,320],[456,320],[643,320],[817,320]],
    [[94,320],[205,488],[455,488],[681,488],[817,320]]
  ];
  let seed=348021;
  const rand=(n=1)=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)*n;
  const jitter=n=>rand(2*n)-n, pick=a=>a[Math.floor(rand(a.length))];
  const midnight='#0b1729', iron='#27384a', fire='#ffc166', ivory='#ffeab1';
  function grad(x,y,a,b,...colors) {
    const f=g.createLinearGradient(x,y,a,b);
    colors.forEach((c,i)=>f.addColorStop(i/(colors.length-1),c));
    return f;
  }
  function rect(x,y,w,h,c) { g.fillStyle=c; g.fillRect(x,y,w,h); }
  function paint(fill,col,width) {
    if(fill) { g.fillStyle=fill; g.fill(); }
    if(col) { g.strokeStyle=col; g.lineWidth=width||1; g.stroke(); }
  }
  function poly(a,fill,col,w) {
    g.beginPath(); g.moveTo(a[0],a[1]);
    for(let i=2;i<a.length;i+=2) g.lineTo(a[i],a[i+1]);
    if(fill) g.closePath();
    paint(fill,col,w);
  }
  function line(a,c,w) { poly(a,null,c,w); }
  function oval(x,y,a,b,c,edge,w) {
    g.beginPath(); g.ellipse(x,y,a,b,0,0,2*pi); paint(c,edge,w);
  }
  function haze(x,y,a,b,c) {
    g.save(); g.translate(x,y); g.scale(a,b);
    const f=g.createRadialGradient(0,0,0,0,0,1);
    f.addColorStop(0,c); f.addColorStop(1,'rgba(0,0,0,0)');
    rect(-1,-1,2,2,f); g.restore();
  }
  function star(x,y,r,tint) {
    poly([x,y-r,x+.17*r,y-.16*r,x+.81*r,y,x+.17*r,y+.16*r,x,y+r,
          x-.17*r,y+.16*r,x-.81*r,y,x-.17*r,y-.16*r],tint);
  }
  function reflection(x,y,len,spread,warm) {
    for(let i=0;i<len;i+=.65+rand(2.2)) {
      const f=i/len;
      const tx=x+jitter(spread*(.25+f)), d=.4+rand(spread)*(1-f);
      rect(tx-d,y+i,d*2,.4+rand(1.25),
           pick(warm?['#e579395e','#ffbe6378','#ffc17752','#ffe9ac99']:
                     ['#57c5df8c','#50edff4d','#a3e8fb87','#67add869']));
    }
  }
  function sky() {
    rect(0,0,W,76,grad(0,0,0,74,'#09142b','#1e3762','#5491ad'));
    haze(380,20,225,60,'#56a9ef42');
    for(let j=0;j<187;j++) {
      const x=rand(W), y=rand(57);
      if((x<153||x>747)&&y<40) continue;
      if(j%12===0) star(x,y,1.5+rand(1.6),'#b8e7ff');
      else oval(x,y,.25+rand(.5),.5,pick(['#a9d7e6','#91b6e1a6','#fff1c7']));
    }
    // A waning moon between the roofs on the opposite shore.
    haze(384,19,48,34,'#89e8ff4d');
    g.beginPath(); g.moveTo(388,8);
    g.bezierCurveTo(369,5,368,32,386,30);
    g.quadraticCurveTo(395,29,396,19);
    g.bezierCurveTo(390,29,373,16,388,8);
    g.fillStyle='#dbf6fd'; g.fill();
    for(let j=0;j<10;j++) {
      const x=155+rand(590), y=12+rand(28);
      poly([x-53,y+3,x-16,y,x-12,y-3,x+6,y-2,x+17,y,x+58,y+1],'#86b7ce24');
    }
    for(let j=0;j<2;j++) {
      const a=[0,68];
      for(let x=0;x<925;x+=16) {
        const edge=x<154||x>746;
        a.push(x,edge?49+rand(8):37+7*j+sin(.024*x)*6+rand(9));
      }
      poly([...a,924,69],j?'#2b4b70':'#3d668a');
    }
    const glints=[];
    function keep(x,y,w,roof,col,spire) {
      rect(x-w,y,2*w,69-y,col);
      rect(x-w,y,3,69-y,'#7bc0db25');
      poly([x-w-2,y,x-w+1,y-3,x,y-roof,x+w-1,y-3,x+w+2,y],col);
      line([x-w-1,y-1,x,y-roof],'#7aacbe7a',.8);
      if(spire) {
        line([x,y-roof,x,y-roof-6],midnight,1);
        poly([x,y-roof-6,x+8,y-roof-4,x+4,y-roof-3,x,y-roof-2],'#c27b53');
      }
      for(let a=x-w+2;a<x+w-1;a+=4)
        for(let b=y+3;b<65;b+=5)
          if(rand()<.64) rect(a,b,1.5,2.4,pick(['#ffc674','#f69855','#ffdb8791','#81b7ca92']));
      if(spire) glints.push(x);
    }
    for(let x=0;x<920;x+=9+rand(5)) {
      const edge=x<161||x>739;
      keep(x,edge?56+rand(6):43+rand(16),6+rand(4),4+rand(6),'#243f61',false);
    }
    for(const [x,b,w,r] of [[201,41,7,12],[223,37,11,16],[248,42,7,10],
           [334,45,6,12],[498,39,10,16],[520,44,8,15],[621,41,10,13],[691,36,9,17],[708,40,7,16]]) {
      keep(x,b,w,r,'#142d4b',true);
    }
    for(let x=-3;x<920;x+=10+rand(6)) {
      const b=53+rand(9);
      keep(x,b,7+rand(5),4+rand(6),'#122842',false);
      if(rand()<.22) glints.push(x);
    }
    rect(0,66,W,4,'#0d2037');
    rect(0,69,W,1,'#64aac27a');
    for(const x of glints) {
      haze(x,64,10,5,'#ff892847'); rect(x-1,63,2,2,fire);
      reflection(x,70,15+rand(16),5,true);
    }
    reflection(384,70,23,17,false);
  }

  const river=y=>546+12*sin((y-151)*pi/169)+4*sin((y-151)*pi/84.25)
                     +(y<128?Math.pow((128-y)/52,2)*23:0);
  const bank=(s,y)=>river(y)+s*(37+4*sin(y*.055)+1.8*cos(y*.143)+2*sin(y*.231)
                     +Math.max(0,y-515)*.6+Math.max(0,110-y)*.27);
  function sea() {
    rect(0,65,W,545,grad(0,67,0,600,'#204e68','#16445e','#113c59','#0c2846','#143f55'));
    rect(440,72,212,528,grad(440,0,652,0,'#00172400','#092b42','#1e5975','#103149','#00172400'));
    for(let j=0;j<1950;j++) {
      const y=j<700?(j<300?69+rand(32):531+rand(72)):77+rand(490);
      const x=j<700?rand(W):river(y)+jitter(50);
      const len=1+rand(14);
      line([x,y,x+len*.47,y+jitter(1),x+len,y+jitter(.75)],
           pick(['#6be1eb2f','#50b6de3e','#17577382','#000e2759','#69cdd22b']),.55+rand(1.1));
    }
    for(let j=0;j<37;j++) {
      let y=67+rand(516);
      reflection(river(y)+jitter(22),y,6+rand(24),3+rand(4),j%9===0);
    }
    for(let j=0;j<28;j++) reflection(rand(W),551+rand(33),12+rand(23),6,j%4===0);
    sky();
  }

  function rock(x,y,r,wet=false) {
    const h=r*(.48+rand(.45));
    oval(x+1,y,r*1.13,.42*r,wet?'#041a2fbd':'#080e2278');
    poly([x-r,y-1,x-r*.57,y-h*.9,x+.18*r,y-h,x+.75*r,y-h*.74,x+r,y-1,
          x+.46*r,y+.15*r,x-.54*r,y+.1*r],wet?'#1b3247':'#26394a','#101f30',.75);
    poly([x-r,y-1,x-r*.55,y-h*.9,x+.18*r,y-h,x+.68*r,y-h*.71,x,y-h*.48,x-r*.33,y-h*.45],
         wet?'#506780':'#516573');
    line([x-r*.65,y-h*.68,x+.02*r,y-h],wet?'#72b3c5':'#788c92',.8);
    if(wet) line([x-r,y+.15*r,x-r*.36,y+.3*r,x+r*.7,y+.25*r],'#81e8f1a8',.9);
  }
  function ground(s) {
    const left=s<0, outer=left?-4:W+4, north=95, south=546;
    const edge=[outer,north];
    for(let y=north;y<=south;y+=3) edge.push(bank(s,y),y);
    edge.push(outer,south);
    for(let y=97;y<550;y+=3) {
      const x=bank(s,y);
      line([x+4*s,y,x-15*s,y+6],'#07192f78',6);
      line([x,y,x-s*rand(8),y+rand(4)],'#57c9d54e',1.25);
    }
    g.save();
    poly(edge,grad(0,93,0,546,'#243c48','#26484c','#193d47','#203f4c','#182f41'),midnight,3);
    g.clip();
    for(let i=0;i<1400;i++) {
      const y=90+rand(470), x=left?rand(530):550+rand(370);
      const w=6+rand(38), h=2+rand(14);
      poly([x-w,y,x-.6*w,y-h,x-.23*w,y-h*.58,x+.26*w,y-h*.9,x+w,y-h*.2,
            x+w*.72,y+h*.6,x+w*.22,y+h*.9,x-w*.56,y+h*.6],
           pick(['#6fa37d12','#5074851a','#071f3927','#4a696d18','#4369581f']));
    }
    // Worn grass and individual slate chips break up the open ground.
    for(let j=0;j<4100;j++) {
      const x=left?rand(533):559+rand(344), y=92+rand(450);
      const col=pick(['#acd9a53f','#081c3883','#6393963c','#6b9f8d31']);
      if(j%5) line([x,y,x+rand(3)+.5,y+rand(1)],col,.4+rand(1.1));
      else poly([x-2,y-2,x,y-1,x+1,y-3.5,x+1.2,y-1,x+3,y-2,x+1,y+.8,x,y+.6],col);
    }
    for(let j=0;j<84;j++) {
      const y=rand(450)+96, x=bank(s,y);
      haze(x+4*s,y,17,24,'#0921334d');
    }
    g.restore();
    for(let y=94;y<546;y+=7+rand(7)) {
      const x=bank(s,y);
      rock(x+s,y,5+rand(7),true);
      if(rand()<.7) rock(x-5*s,y+4,2+rand(4),true);
      if(rand()<.48) {
        for(let i=0;i<6;i++) {
          const a=x+s*(rand(6)+4);
          line([a,y,a+jitter(3),y-3-rand(7)],pick(['#346860','#568b78','#235051']),1.3);
        }
      }
    }
  }

  function wall(a,b,y,h,crenels=false) {
    rect(a,y,b-a,h,'#101c2b');
    rect(a,y+h,b-a,3,'#08142c66');
    for(let row=0;row<h-2;row+=4) {
      for(let x=a;x<b-1;) {
        let w=Math.min(b-x,8+rand(8));
        rect(x,y+row,w-.65,3.5,pick(['#2a3a50','#31485b','#384e61','#20364c']));
        rect(x,y+row,w-.55,.6,'#7792a75c');
        x+=w;
      }
    }
    for(let x=a-1;x<b;x+=13) {
      const w=Math.min(b-x+1,12.4);
      rect(x,y-2,w,3.6,'#536780'); rect(x,y-2,w,.8,'#91adbb');
    }
    if(crenels) for(let x=a+3;x<b-5;x+=16) {
      rect(x,y-6,8,5,iron); rect(x,y-7,8,2,'#6e879d'); rect(x+6,y-5,2,4,'#162638');
    }
  }
  function lamp(x,y,k=1) {
    g.save(); g.translate(x,y); g.scale(k,k);
    haze(0,0,24,11,'#ffae404d');
    oval(0,0,4.5,1.75,midnight);
    rect(-1.35,-13,2.7,13,midnight); rect(-.9,-11,.8,10,'#c68943');
    rect(-3,-3,6,2,iron);
    poly([-3,-16,3,-16,2,-10,-2,-10],'#ffa441',midnight,1.5);
    poly([-4,-16,0,-20,4,-16],iron,midnight);
    haze(0,-13,18,18,'#ffa22293'); rect(-1.25,-15,2.5,4,'#fff3b8');
    g.restore();
  }
  function dock(x,y,w,h) {
    rect(x+4,y+5,w,h,'#08172ea1');
    rect(x-1,y,w+2,h+3,midnight);
    for(let v=y;v<y+h;v+=4) {
      rect(x,v,w,3.5,pick(['#695246','#785c47','#574943','#625050']));
      rect(x,v,w,.65,'#ba9065');
    }
    for(const a of [x+2,x+w-2]) {
      for(let v=y+3;v<y+h+3;v+=13) {
        rect(a-2,v-4,4,7,'#261e24'); oval(a,v-4,2.3,1.3,'#b1926e');
      }
      reflection(a,y+h+2,12,3,false);
    }
    lamp(x+3,y+h-4,.76);
    reflection(x+3,y+h+3,26,6,true);
  }
  function ramparts() {
    for(const [a,b] of [[-2,512],[591,904]]) {
      wall(a,b,93,10,true);
      for(let x=a+34;x<b-8;x+=83) {
        rect(x-5,89,11,16,midnight); rect(x-4,89,7,15,'#47566a');
        rect(x-6,87,12,4,'#6f8695'); lamp(x,88,.64);
      }
    }
    for(const [a,b] of [[-5,475],[595,903]]) {
      wall(a,b,539,15,true);
      for(let x=a+23;x<b-8;x+=74) {
        rect(x-5,532,11,22,midnight); rect(x-4,532,7,21,'#364a5a');
        rect(x-6,531,12,3,'#6a8595');
        if(rand()<.7) { lamp(x,533,.81); reflection(x,555,35,8,true); }
        else rock(x,557,6+rand(5),true);
      }
    }
    dock(160,540,24,32); dock(372,540,36,41); dock(654,540,29,36); dock(754,540,17,24);
    for(let j=0;j<40;j++) {
      const x=rand(W);
      if(x<130||x>815||Math.abs(x-531)<76) rock(x,557+rand(55),4+rand(11),true);
    }
  }

  // Corners share mitred cross-sections, so the pavers follow the actual
  // polylines, including the diagonal approaches to the two strongholds.
  function road(points) {
    const normals=[], lengths=[];
    for(let i=1;i<points.length;i++) {
      const dx=points[i][0]-points[i-1][0],dy=points[i][1]-points[i-1][1];
      const d=Math.hypot(dx,dy);
      normals.push([-dy/d,dx/d]); lengths.push(d);
    }
    const joins=points.map((p,i)=>{
      const a=normals[Math.max(0,i-1)], b=normals[Math.min(i,normals.length-1)];
      const d=1+a[0]*b[0]+a[1]*b[1];
      return [(a[0]+b[0])/d,(a[1]+b[1])/d];
    });
    const trace=d=>points.flatMap(([x,y],j)=>[x+d*joins[j][0],y+d*joins[j][1]]);
    g.lineCap='butt';
    line(trace(0),'#081a2a71',56);
    line(trace(0),'#101b30',49);
    line(trace(0),'#2d4057',46);
    g.lineCap='round';
    for(let i=0;i<lengths.length;i++) {
      function at(t,d) {
        const a=points[i],b=points[i+1],va=joins[i],vb=joins[i+1];
        return [a[0]+va[0]*d+(b[0]-a[0]+(vb[0]-va[0])*d)*t,
                a[1]+va[1]*d+(b[1]-a[1]+(vb[1]-va[1])*d)*t];
      }
      for(let row=0;row<8;row++) {
        const rim=row===0||row===7;
        const lo=row===0?-23:row===7?18:(row-4)*6, hi=lo+(rim?5:6);
        for(let start=0;start<.999;) {
          const step=(rim?12+rand(4):11+rand(10))*(start===0&&row%2?.56:1);
          let end=Math.min(1,start+step/lengths[i]);
          if((1-end)*lengths[i]<4) end=1;
          const a=at(start,lo),b=at(end,lo),c=at(end,hi),d=at(start,hi);
          poly([...a,...b,...c,...d],
               pick(rim?['#435164','#536275','#4b5e6c','#526374']:
                        ['#606e7d','#5b6877','#687985','#6d7d86','#566977','#616d7b']),
               rim?'#172438':'#33495d',.9);
          line([...at(start+.003,hi-.9),...at(start+.003,lo+.6),...at(end-.004,lo+.6)],
               rim?'#a6bec1a3':'#c4d5d45e',.78);
          if(rand()<.65) {
            const u=(start+end)*.5,mid=(hi+lo)/2+jitter(1);
            line([...at(u-.006,mid),...at(u+.006,mid+.4)],rand()<.5?'#d5ece836':'#18243550',.85);
          }
          start=end;
        }
      }
    }
    for(const s of [-1,1]) {
      line(trace(18.4*s),'#263348',1.55);
      line(trace(19.3*s),'#d6b377ba',.75);
    }
  }

  // Flush-cut paving under the two building footprints hides the three ends.
  function junction(x) {
    g.save(); g.translate(x,320);
    const apron=[-32,-16,-24,-24,24,-24,32,-16,32,16,24,24,-24,24,-32,16];
    poly(apron,'#25394b',midnight,1.6);
    g.clip();
    for(let row=0;row<6;row++) {
      for(let a=-33-(row%2)*8;a<32;a+=16) {
        const y=-23+7.8*row;
        rect(a,y,15.2,7.15,row%2?'#526272':'#5b6975');
        line([a,y+6.5,a,y,a+15,y],'#82939d',.8);
      }
    }
    poly(apron,null,'#213446',2);
    g.restore();
  }

  function crossing(y,style) {
    const x=546, accent=['#cc965b','#cfb176','#859dab'][style];
    g.save(); g.translate(x,y);
    // Quay shadows, abutments, and the arch seen below the near parapet.
    rect(-52,20,104,27,grad(0,20,0,47,'#050e1ef0','#0b183b00'));
    for(const s of [-1,1]) {
      for(let j=0;j<5;j++) rock(s*(35+rand(11)),28+rand(10),4+rand(5),true);
      reflection(s*35,34,24,6,true);
      for(let q=0;q<5;q++) {
        const yy=34+rand(17);
        line([s*38,yy,s*25,yy+1,s*20,yy+jitter(3)],'#80e1ef6b',.8);
      }
    }
    g.beginPath(); g.moveTo(-52,19); g.lineTo(52,19);
    g.lineTo(49,39); g.lineTo(34,40);
    g.bezierCurveTo(29,22,-29,22,-34,40);
    g.lineTo(-49,39); g.closePath(); paint('#243144',midnight,1.7);
    for(let j=0;j<13;j++) {
      const a=pi*j/13,b=pi*(j+1)/13;
      poly([34*cos(a),40-12*sin(a),34*cos(b),40-12*sin(b),
            40*cos(b),40-18*sin(b),40*cos(a),40-18*sin(a)],
           j===6?accent:j%2?'#455469':'#36495b',midnight,.8);
    }
    for(const a of [-50,38]) wall(a,a+12,21,16);
    function rail(v) {
      rect(-52,v-6,104,8,midnight);
      for(let j=0;j<13;j++) {
        const a=j*8-52;
        rect(a,v-5,7.5,6,j%2?'#435771':'#384a63');
        rect(a+2,v-4,3.5,5,'#15283a');
      }
      rect(-53,v-8,106,3,'#5e7484'); rect(-52,v-8,104,1,accent);
      for(const a of [-49,-25,0,25,49]) {
        rect(a-3,v-10,6,13,iron); rect(a-4,v-11,8,3,'#687689');
        rect(a-4,v-11,8,.9,'#b7cece'); rect(a-1.5,v-6,3,4,accent);
      }
    }
    rail(-21);
    // Shallow steps and transverse stones; no obstacles on the travel lane.
    rect(-54,-21,108,42,'#243448');
    for(let a=-54;a<54;a+=6) {
      for(let b=-21;b<20;b+=14) {
        rect(a,b,5.6,13.5,pick(['#77818d','#667583','#5a6f81','#627483']));
        rect(a,b,.65,13.2,'#bfcecf7a'); rect(a,b,5.5,.6,'#bccacb73');
      }
    }
    rect(-54,-21,108,42,grad(-54,0,54,0,'#09172c45','#a6d2ee2d','#09162b35'));
    for(const s of [-1,1]) {
      rect(-53,s*17,106,1,accent);
      rect(45*s-1,-21,2,42,'#15283d');
      rect(45*s,-21,1,42,accent);
      for(let j=-40;j<=40;j+=10) oval(j,s*17,1,1,'#ffdc8e',iron,.45);
      lamp(s*47,-28,.86);
    }
    rail(24);
    for(const s of [-1,1]) lamp(s*49,17,.76);
    g.restore();
  }

  function windowLight(x,y,w,h) {
    const lit=rand()>.14;
    rect(x-1.5,y-1.4,w+3,h+3,'#111b2a');
    rect(x,y,w,h,lit?grad(x,y,x,y+h,'#e36d37','#ffdf84'):'#394e66');
    rect(x+w*.5-.45,y,.9,h,'#553431');
    rect(x,y+h*.48,w,.75,'#6c3c2d');
    rect(x-1.6,y+h+1,w+3.2,1.4,'#947151');
    if(lit) haze(x+w*.52,y+h*.58,w*2,h*1.45,'#ff833539');
  }
  function cottage(x,y,k,red,side) {
    g.save(); g.translate(x,y); g.scale(k,k);
    oval(3,0,30,6,'#08122167');
    poly([-22,0,12,5,31,-3,34,-22,-19,-19],'#0b1a308f');
    haze(-5,4,37,14,'#fa933329');
    g.scale(side,1);
    const roof=red?['#683f42','#a35942','#784446','#733c40','#d48956']:
                   ['#294463','#496789','#335574','#253e60','#83a9bb'];
    // Stone sill and the timber frame on the street-facing elevation.
    poly([-21,-18,14,-21,15,1,-21,3],grad(0,-17,0,3,'#463231','#92644c'),midnight,1.4);
    poly([14,1,14,-20,18,-33,25,-24,25,-6],'#493539',midnight,1.3);
    line([-21,1,14,-1,25,-8],iron,3.5);
    line([-21,-1,14,-3,25,-10],'#967c64',.9);
    for(let a=-20;a<=14;a+=11) line([a,-18,a,-2],'#35252b',1.8);
    poly([-6,-13,-1,-17,3,-14,3,0,-6,1],'#301f26',midnight,1.2);
    rect(-5,-12,7,10,'#53392f'); rect(-4,-11,5,3,fire);
    line([-1.5,-11,-1.5,-8],'#754535',.9); oval(.5,-5,.85,.8,ivory);
    windowLight(-18,-12,6.2,7); windowLight(6,-13,5,7);
    windowLight(17,-20,4.5,6);
    poly([-8,-13,3,-14,6,-11,-9,-10],'#704132',midnight,.8);
    g.save(); g.globalAlpha=.7;
    poly([-8,-13,3,-14,6,-11,-9,-10],team); g.restore();
    line([-9,-10,6,-11],'#dfbe7c',1);
    poly([-9,2,4,1,8,4,-12,5],'#536071',midnight,.8);
    line([-10,3,6,2],'#a19783',.8);
    // A chimney trailing into the harbour mist.
    if(rand()>.35) {
      for(let j=0;j<5;j++) {
        haze(-3+j*3,-44-j*2.9,5+j,4+j*.5,'#afc5d53d');
      }
      rect(-8,-43,6,14,'#293044'); rect(-8,-43,3.7,11,'#71514a');
      rect(-9,-44,8,2.4,'#a99784'); rect(-8,-44,6,1,midnight);
    }
    poly([-24,-16,-11,-35,18,-37,27,-24,24,-22,18,-32,15,-18],roof[0],midnight,1.6);
    poly([-24,-16,-11,-35,18,-37,15,-18],roof[0],midnight,1.55);
    for(let j=0;j<5;j++) {
      const fy=j/5;
      const a=-11-13*fy, b=18-3*fy, v=-35+fy*19;
      for(let q=0;q<7;q++) {
        const u=a+(b-a)*q/7, z=a+(b-a)*(q+1)/7;
        const h=v-2*q/7;
        poly([u,h,z-.22,h-.28,z-.85,h+2.92,u-2.1,h+3.35],
             pick([roof[0],roof[1],roof[2],roof[3]]));
      }
      line([a-2.2,v+3.2,b-.7,v+1.25],'#99d5eb42',.6);
    }
    line([-24,-16,-11,-35,18,-37,27,-24],roof[4],1.3);
    line([-25,-16,15,-18,18,-37],'#172636',2);
    line([-25,-17,15,-19],roof[4],.8);
    if(rand()<.65) {
      rect(-9,-26,10,8,'#4e3638'); windowLight(-6.5,-25,5,4);
      poly([-11,-25,-5,-32,3,-26,-4,-28],roof[1],midnight,1);
      line([-11,-25,-5,-32,3,-26],roof[4],.9);
    }
    g.restore();
  }
  function fir(x,y,k) {
    g.save(); g.translate(x,y); g.scale(k,k);
    const frost=rand()<.34;
    const shade=frost?'#18304a':'#0c2938',mid=frost?'#24506a':'#15464b',
          edge=frost?'#517b91':'#33746d';
    oval(4,0,12,3.5,'#030e218c');
    rect(-1.4,-10,2.8,10,'#332939');
    for(let j=0;j<4;j++) {
      const b=-4-j*6, r=11-j*1.75, h=15-j*.68;
      poly([0,b-h,-r*.55,b-h*.46,-r*.44,b-h*.49,-r,b,-r*.56,b-1,-r*.47,b+1,
            -r*.14,b-.4,0,b+2,r*.31,b-.9,r*.55,b+.25,r*.52,b-1,r*.93,b,
            r*.58,b-5,r*.69,b-5],shade,'#08192a',.85);
      poly([0,b-h,-r*.98,b-.7,-r*.56,b-2.2,-r*.48,b-.5,-r*.21,b-3,
            0,b-.65,r*.1,b-5,r*.34,b-2],mid);
      line([-r*.91,b-1,-r*.42,b-6,-r*.56,b-5.5,0,b-h],edge,j>2?1.2:.85);
      line([1,b-h+3,r*.47,b-5.5],'#4f939653',.9);
    }
    g.restore();
  }
  function bush(x,y,k) {
    const r=6*k;
    oval(x+2,y,r*1.25,r*.43,'#0b192d8f');
    for(let j=0;j<8;j++) {
      const a=x+jitter(r),b=y-rand(r*.7);
      oval(a,b,r*.42,r*.49,pick(['#163842','#1d5051','#265957']));
      line([a-r*.3,b-r*.22,a,b-r*.5,a+r*.22,b-r*.44],'#5c956e',.85);
    }
  }
  function courtyard(x,y,w) {
    for(let j=0;j<7;j++) {
      const c=x-w*.5+4*j;
      for(let a=c+(j%2)*5;a<c+w-6;a+=10) {
        poly([a,y+j*5,a+9,y+j*5,a+12,y+j*5+4,a+3,y+j*5+4],
             pick(['#59707a5c','#2f4757','#1a3442','#65797f50']));
      }
    }
  }
  function box(x,y,k) {
    g.save(); g.translate(x,y); g.scale(k,k);
    oval(1,1,7,2,'#09182cb0'); rect(-5,-9,9,9,'#6e4832');
    poly([4,-9,7,-12,7,-3,4,0],'#46312e',midnight,.8);
    poly([-5,-9,-2,-12,7,-12,4,-9],'#ad8154',midnight,.8);
    line([-4,0,4,-8,-4,-8,4,0,-4,0,-4,-8],'#b88b59',1);
    g.restore();
  }

  function settlement() {
    // All substantial dressing is confined to the islands between the roads.
    for(const [x,y,w] of [[287,214,102],[371,221,73],[640,218,61],[293,403,130],
                         [414,401,52],[639,399,82]]) courtyard(x,y,w);
    for(const [a,b,y] of [[231,323,202],[355,402,203],[616,672,207],[235,350,387],
                         [378,437,394],[592,664,388]]) wall(a,b,y,6);
    for(const [a,b,y] of [[252,309,249],[338,405,252],[613,661,248],[235,301,436],
                         [340,392,442],[603,658,433]]) wall(a,b,y,6);
    // Short returns at the two fortified ends, set back from both structures.
    for(const [a,b,y] of [[0,33,257],[0,38,369],[865,903,256],[866,903,369]]) wall(a,b,y,10,true);
    const props=[];
    function put(fn,x,y,...args) { props.push([y,fn,x,...args]); }
    const houses=[
      [255,223,.89,0,1],[299,222,1,1,1],[372,227,.93,0,-1],
      [628,227,.87,1,1],[664,232,.73,0,1],
      [260,406,.76,0,-1],[300,414,1.05,0,1],[347,420,.78,1,1],[412,419,.87,0,-1],
      [619,409,.91,0,-1],[661,405,.87,1,1],
      [61,156,.8,0,1],[843,157,.94,0,-1],[68,450,.8,1,-1],[817,471,.8,0,1]
    ];
    for(const p of houses) put(cottage,...p);
    const groves=[
      [27,133,28,38,20,1.38],[107,132,39,21,16,1.02],[101,177,30,18,10,1.03],
      [26,210,37,36,21,1.27],[42,303,19,39,7,.75],[23,401,29,25,16,1.24],
      [70,504,70,29,29,1.26],[113,455,31,35,12,1.04],[14,469,27,32,14,1.31],
      [40,616,76,12,23,1.48],
      [875,211,25,39,14,1.22],[883,298,14,52,10,.9],[860,123,46,25,19,.9],
      [787,146,33,25,13,1.27],[889,405,33,24,19,1.34],
      [832,421,26,20,7,.96],[861,507,56,28,29,1.14],
      [781,501,34,20,11,.88],[861,616,79,12,20,1.54],
      [173,242,26,24,9,.94],[215,228,18,24,8,.98],[337,213,11,7,4,.76],
      [438,223,28,24,10,.94],[472,245,17,20,7,.92],
      [600,221,9,15,5,.97],[700,237,14,16,6,.81],
      [196,390,26,16,12,.88],[225,419,13,14,6,.81],[382,390,17,14,6,.86],
      [460,412,18,26,14,1.12],[592,403,8,23,6,.9],[705,403,25,22,10,1.04],
      [264,116,29,5,8,.63],[401,113,30,6,9,.72],[638,116,27,4,7,.69]
    ];
    function clearance(x,y) {
      let d=1e6;
      for(const lane of routes) for(let j=1;j<lane.length;j++) {
        const [a,b]=lane[j-1], vx=lane[j][0]-a,vy=lane[j][1]-b;
        const f=Math.min(1,Math.max(0,((x-a)*vx+(y-b)*vy)/(vx*vx+vy*vy)));
        d=Math.min(d,(x-a-vx*f)**2+(y-b-vy*f)**2);
      }
      return Math.sqrt(d);
    }
    for(const [x,y,w,h,n,k] of groves) for(let j=0;j<n;j++) {
      const a=x+jitter(w),b=y+jitter(h),scale=k*(.66+rand(.55));
      if(clearance(a,b)<31||clearance(a,b-29*scale)<32) continue;
      if((Math.abs(a-94)<56||Math.abs(a-817)<56)&&b>179&&b<349) continue;
      put(fir,a,b,scale);
    }
    for(let j=0;j<200;j++) {
      const a=rand(W),b=113+rand(418);
      if(clearance(a,b)<30||Math.abs(a-river(b))<48) continue;
      if((Math.abs(a-94)<50||Math.abs(a-817)<45)&&b>200&&b<345) continue;
      if(rand()<.53) put(rock,a,b,2+rand(5));
      else put(bush,a,b,.46+rand(.56));
    }
    for(const [x,y] of [[276,240],[284,244],[352,237],[383,242],[652,243],
                         [315,425],[321,428],[411,430],[626,426],[636,420],
                         [74,168],[836,169],[66,460],[827,479],[392,550],[399,553]]) {
      put(box,x,y,.7+rand(.38));
    }
    for(const [x,y] of [[234,250],[321,233],[400,247],[614,249],[685,247],
                         [242,429],[366,433],[432,431],[603,427],[671,420],
                         [75,171],[863,169],[86,457],[830,483]]) put(lamp,x,y,.77);
    props.sort((a,b)=>a[0]-b[0]);
    for(const [y,fn,x,...args] of props) fn(x,y,...args);
  }

  g.save();
  g.beginPath(); g.rect(0,0,W,H); g.clip();
  g.lineJoin=g.lineCap='round';
  sea(); ground(-1); ground(1); ramparts();
  for(const route of routes) road(route);
  junction(94); junction(817);
  crossing(151,0); crossing(320,1); crossing(488,2);
  settlement();
  // Inset street lighting stays outside the deployment and convoy footprints.
  for(const [x,y] of [[160,154],[310,124],[405,181],[471,124],[611,125],[728,167],
                       [166,293],[227,351],[367,293],[407,351],[615,291],[709,350],
                       [161,476],[260,519],[371,461],[472,519],[615,519],[723,479]]) {
    lamp(x,y,.81);
  }
  rect(0,0,W,H,grad(0,0,W,0,'#040d2463','#05182b00','#05182b00','#05182b00','#030b2263'));
  rect(0,532,W,68,grad(0,532,0,600,'#02092100','#03092173'));
  for(const x of [0,740]) {
    g.save(); g.translate(x===0?0:900,0); g.scale(x===0?1:-1,1);
    haze(18,-2,162,59,'#040e29c7'); g.restore();
  }
  g.restore();
}
