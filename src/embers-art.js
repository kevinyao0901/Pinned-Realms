// The Last Backup. Local units are hundredths of the requested model width.
// The origin is the footprint, not the centre of the sprite.
function drawEmbersModel(g, kind, x, y, size, clock, teamColor, progress = 0) {
  if (!(size > 0)) return;
  const t = clock || 0, sin = Math.sin, cos = Math.cos, pi = Math.PI, tau = 2*pi;
  const ink = '#101423', bronze = '#764329', gold = '#ffce6b', cream = '#fff5c9';
  const sky = '#90f6ff', crest = teamColor || '#53c6ff', sides = [-1, 1];
  const throb = .5 + .5*sin(3.2*t);

  function paint(fill, edge, w) {
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (edge) { g.lineWidth = w || 1; g.strokeStyle = edge; g.stroke(); }
  }
  function path(coords, fill, edge, w) {
    g.beginPath();
    g.moveTo(coords[0],coords[1]);
    for (let j=2; j<coords.length;) {
      const q = coords[j++];
      if (typeof q === 'number') g.lineTo(q,coords[j++]);
      else if (q.length === 4) g.quadraticCurveTo(...q);
      else g.bezierCurveTo(...q);
    }
    if (fill) g.closePath();
    paint(fill, edge, w);
  }
  function line(coords, edge, w) { path(coords, null, edge, w); }
  function oval(a,b,rx,ry,fill,edge,w) {
    g.beginPath(); g.ellipse(a,b,rx,ry,0,0,tau); paint(fill,edge,w);
  }
  function grad(a,b,c,d,...colors) {
    const f = g.createLinearGradient(a,b,c,d);
    colors.forEach((col,j)=>f.addColorStop(j/(colors.length-1),col));
    return f;
  }
  function glow(a,b,rx,ry,color) {
    g.save(); g.translate(a,b); g.scale(rx,ry);
    const f = g.createRadialGradient(0,0,0,0,0,1);
    f.addColorStop(0,color); f.addColorStop(1,'rgba(0,0,0,0)');
    g.fillStyle = f; g.fillRect(-1,-1,2,2); g.restore();
  }
  function glint(a,b,r,col=cream) {
    path([a,b-r,a+.2*r,b-.2*r,a+.8*r,b,a+.2*r,b+.2*r,
          a,b+r,a-.2*r,b+.2*r,a-.8*r,b,a-.2*r,b-.2*r],col);
  }
  function mirror(s) { g.save(); g.scale(s,1); }
  function brass(r) { return grad(-r,0,r,0,'#92512a','#ffdf84','#fff3b8','#dfa051','#845033'); }
  function shadow(r) {
    oval(2,3,r,11,'#02081738');
    oval(1,1,r*.88,8,'#05091e7a');
  }
  function sparks(count,spread,bottom,h,col,squares=false) {
    for (let j=0;j<count;j++) {
      const k = (t*(.28+.046*(j%4)) + .618*j)%1;
      const a = spread*(.7*sin(j*7)+.24*cos(j+3*k)), b = bottom-h*k;
      const r = (1.5+j%3)*sin(k*pi);
      if (squares) {
        g.fillStyle = j%3 ? col : '#ffaf82';
        g.fillRect(a-r*.5,b-r*.5,r,r);
      } else glint(a,b,r,col);
    }
  }

  // Shared octagonal stonework with a recessed metal turntable.
  function foundation(light) {
    shadow(44);
    for (let k=0;k<2;k++) {
      const b=-3-k*7, rx=42-6*k, ry=13-k*2;
      for (let j=0;j<8;j++) {
        const l=pi*j/8, r=pi*(j+1)/8;
        const x1=rx*cos(l), y1=b+ry*sin(l), x2=rx*cos(r), y2=b+ry*sin(r);
        path([x1,y1,x2,y2,x2,y2+5,x1,y1+5],['#192333','#2b3547','#445265','#526078'][j>>1],ink,1.5);
        line([x1,y1+2,x2,y2+2],j>3?'#8994a2':'#48545f',.9);
      }
      oval(0,b,rx,ry,grad(-rx,b,rx,b,'#8595a3','#384960','#263248'),ink,1.3);
      oval(0,b,rx-2,ry-1,null,brass(rx),1.4);
      oval(0,b,rx-6,ry-3,'#151f31','#091320',1.2);
      oval(0,b,rx-9,ry-4,null,light,1.5);
      for (let j=0;j<8;j++) oval((rx-4)*cos(j*pi/4),b+(ry-2)*sin(j*pi/4),1.3,.85,cream);
    }
    path([-8,1,8,1,6,10,0,14,-6,10],brass(8),ink,1.6);
    path([-5,3,5,3,4,9,0,11,-4,9],crest,bronze,1);
  }

  function tower() {
    const p = Math.max(0,Math.min(1,progress)), turn=1.68*t;
    glow(0,-90,55,53,'#ffbc4952');
    // The far side of the searchlight falls behind the glazed chamber.
    const beamX=47*cos(turn), beamY=-94+9*sin(turn);
    function beam() {
      path([0,-94,beamX,beamY-12,beamX,beamY+12],
           grad(0,-94,beamX,beamY,'#fff4a6d9','#ffc44260','#ffa73500'));
    }
    if (sin(turn)<0) beam();
    foundation('#ffc065');
    for (const s of sides) {
      mirror(s);
      // Hanging regimental colours, each suspended from a bronze yardarm.
      let d=1.8*sin(2*t+s);
      path([18,-74,32,-74,34+d,-47,28+d,-50,26+d,-44,21,-47],crest,ink,2);
      path([18,-74,32,-74,32,-66,23,-62,22,-47,19,-47],'#0c204361');
      line([30,-72,32+d,-51,28+d,-53,26+d,-48,23,-50],cream,1);
      glint(27,-61,4,cream);
      line([17,-74,34,-74],ink,4); line([17,-75,34,-75],gold,1.7);
      oval(35,-74,2.4,2.4,gold,bronze,1);
      g.restore();
    }
    path([-27,-12,-16,-79,16,-79,27,-12,[0,1,-27,-12]],
         grad(-25,0,25,0,'#684334','#c4905e','#92623e','#462c29','#201c26'),ink,2.4);
    for (const s of sides) {
      mirror(s);
      path([9,-73,14,-75,23,-14,13,-10],s<0?'#3c5464':'#172233',ink,1.5);
      path([13,-72,17,-75,26,-14,22,-12],s<0?'#f5c679':'#ab6c38',bronze);
      line([15,-70,23,-16],s<0?cream:'#e8a14a',1.4);
      for (let j=0;j<4;j++) {
        const h=-65+j*13;
        line([11+j,h,16+j*1.8,h-1],'#ffcf73',1.4);
      }
      path([17,-10,18,-25,26,-37,30,-17,35,-12,35,-6,23,-5],
           s<0?'#a27952':'#47342c',ink,1.8);
      path([18,-23,26,-37,29,-33,21,-19],brass(22),bronze);
      line([23,-12,29,-20,30,-13],gold,1.5);
      g.restore();
    }
    // Amber accumulates in the central glass gauge as letters arrive.
    path([-10,-13,-8,-65,0,-73,8,-65,10,-13,0,-8],brass(10),ink,2);
    path([-6,-16,-5,-62,0,-68,5,-62,6,-16,0,-13],'#131c29',bronze,1.4);
    if (p>0) {
      let b=-16-49*p;
      g.save();
      path([-5,-16,-4,-61,0,-66,4,-61,5,-16,0,-14],'#1f3743');
      g.clip(); g.fillStyle=grad(0,-16,0,b,'#ff7e20','#ffc338','#fff48b');
      g.fillRect(-6,b,12,53); g.restore();
      glow(0,b,15,9,'#ffa016cc'); oval(0,b,4.3,1.3,cream);
    }
    for(let j=1;j<=4;j++) line([-6,-16-j*10,6,-16-j*10],'#734328',1.4);
    line([-3.2,-60,-3.6,-20],'#fffcd760',1);
    // Incoming mail emblem above the stairs.
    path([-11,-22,11,-22,11,-9,0,-6,-11,-9],brass(10),ink,1.8);
    path([-9,-20,9,-20,9,-11,0,-9,-9,-11],cream,bronze,1);
    line([-9,-20,0,-13,9,-20],bronze,1.5);
    oval(0,-13,2.3,2.3,'#bd3930');
    // Watch gallery, glazing and ribbed copper roof.
    path([-24,-81,24,-81,19,-73,[0,-65,-19,-73]],brass(24),ink,2);
    oval(0,-81,25,6,'#387078',ink,2);
    oval(0,-80,23,5,null,gold,1.4);
    path([-16,-81,-15,-106,15,-106,16,-81,[0,-75,-16,-81]],
         grad(-16,0,16,0,'#984326','#ffad28','#fff9a6','#ffb423','#763420'),ink,2);
    for(const s of sides) {
      line([s*14,-105,s*16,-81],ink,4.4);
      line([s*14-1,-105,s*16-1,-82],gold,1.5);
      line([s*9,-104,s*9,-79],bronze,1.6);
    }
    path([-24,-105,[-12,-108,-6,-114,0,-124],[8,-111,14,-108,24,-105],
          [7,-98,-7,-98,-24,-105]],grad(-22,0,22,0,'#418c87','#82dbb1','#2d796f','#1b3842'),ink,2);
    line([-23,-105,[0,-97,23,-105]],gold,2);
    for(const s of sides) line([0,-121,[s*3,-111,s*11,-103]],gold,1.3);
    line([0,-119,0,-130],ink,4); line([-1,-119,-1,-130],gold,1.4);
    path([0,-136,4,-129,0,-124,-4,-129],gold,ink,1.8);
    glint(-1,-130,3);
    const lamp=6*cos(turn);
    glow(lamp,-93,29+throb*3,25,'#ffba1ddd');
    if (sin(turn)>=0) beam();
    oval(lamp,-93,6,10,'#ffe45b','#fff48f',1.5);
    oval(lamp,-93,3,8,'#fffddd'); glint(lamp,-93,7+2*throb,'#ffffff');
    sparks(7,34,-85,48,'#ffe799');
  }

  function core() {
    foundation('#53e8ff');
    function buttress(s,a,b,h) {
      mirror(s); g.translate(a,b);
      path([-8,0,-6,-h,1,-h-8,7,-h,9,-3,4,2],
           grad(-7,0,8,0,'#b6cad5','#425c79','#152437'),ink,2);
      path([-6,-h,1,-h-8,7,-h,1,-h+3],brass(8),ink,1.3);
      line([-3,-h+4,-4,-4],sky,2);
      line([3,-h+4,5,-5],'#091525',2);
      line([-7,-5,1,-3,8,-6],gold,1.5);
      oval(1,-h-5,2,2,sky);
      g.restore();
    }
    for (const s of sides) buttress(s,31,-16,s>0?27:22);
    glow(0,-49,54,58,'#26aaff82');
    oval(0,-14,24,7,'#076bb1',ink,2.3);
    oval(0,-15,19,5,'#5fe9ff',sky,1.5);
    const rise=2*sin(2*t);
    // The two halves pass behind and in front of the main crystal.
    function ring(front) {
      g.save(); g.translate(0,-55+.5*rise); g.rotate(-.27+.045*sin(t));
      const from=front?0:pi, to=from+pi;
      const ringLine=(ry,width,col)=>{
        g.beginPath(); g.ellipse(0,0,39,ry,0,from,to);
        g.strokeStyle=col; g.lineWidth=width; g.stroke();
      };
      ringLine(13,10,ink); ringLine(13,7.5,brass(38)); ringLine(13,4.5,crest);
      g.translate(0,-3); ringLine(13,1.15,cream); g.translate(0,3);
      for(let j=0;j<10;j++) {
        const a=j*pi/5+.65*t;
        if ((sin(a)>=0)!==front) continue;
        const u=39*cos(a),v=13*sin(a);
        if(j%5===0) {
          path([u,v-6,u+5,v,u,v+6,u-5,v],gold,ink,1.5);
          path([u,v-3,u+2,v,u,v+3,u-2,v],sky);
        } else oval(u,v,1.3,1.6,cream,bronze,.65);
      }
      g.restore();
    }
    ring(false);
    g.save(); g.translate(0,rise);
    path([0,-105,20,-70,16,-45,0,-21,-16,-45,-20,-70],
         grad(0,-104,0,-21,'#d5ffff','#26b9ff','#1f4ec9','#6ae7ff'),ink,3);
    path([0,-104,-19,-70,-7,-64],'#85f5ff');
    path([0,-104,-7,-64,9,-71],'#c8ffff');
    path([0,-104,9,-71,19,-70],'#40a5ef');
    path([-19,-70,-7,-64,-1,-23,-15,-45],'#1c93ed');
    path([9,-71,19,-70,15,-45,0,-23],'#243fa2');
    path([-7,-64,9,-71,0,-23],grad(0,-70,0,-21,'#1492f0','#00d6ff','#234fb0'));
    line([-15,-45,-19,-70,0,-104,9,-71,-7,-64,-19,-70],sky,1.4);
    line([-7,-64,0,-104,-3,-78],cream,1.2);
    line([-7,-64,0,-23,9,-71,19,-70],'#7bebff',1.2);
    glow(0,-62,19,27,'#09fbffa8');
    path([0,-78,7,-63,0,-48,-7,-63],'#37c9ef',sky,1.7);
    glint(0,-63,7+1.6*throb,'#ffffff'); glint(-12,-82,4,sky);
    g.restore();
    ring(true);
    for (const s of sides) {
      buttress(s,22,-4,17);
      mirror(s);
      g.translate(29,-81+3*sin(2*t+s));
      path([0,-9,5,1,0,10,-5,1],'#2185da',ink,1.7);
      path([0,-9,0,10,-4,1],sky);
      line([-4,1,0,-9,4,1],'#bcfaff',1.3); g.restore();
    }
    glow(0,-17,26,10,'#40e9ffe6');
    sparks(10,40,-12,79,sky);
  }

  function wheel(a, b, r) {
    g.save(); g.translate(a,b); g.scale(.86,1);
    oval(0,0,r+1,r+1,'#32222b',ink,2);
    oval(0,0,r-1,r-1,'#331f21',gold,2);
    g.rotate(t*3.4);
    for (let j=0;j<3;j++) {
      g.rotate(pi/3); line([-r+2,0,r-2,0],'#ce7640',2.2);
    }
    oval(0,0,4,4,brass(4),bronze);
    oval(0,0,1.7,1.7,sky);
    g.restore();
  }
  function ark() {
    shadow(32);
    glow(0,-42,54,42,'#ffb51f63');
    const rise = 1.2*sin(5*t);
    wheel(27,-6,8);
    g.save(); g.translate(0,rise);
    for (const s of sides) {
      mirror(s);
      g.translate(17,-39); g.rotate(.065*sin(4*t));
      // Enamel feathers interlock with the gilt traces of the memory chip.
      path([0,5,2,-14,[21,-19,30,-34],[32,-21,23,-14],31,-19,
            [28,-9,21,-6],27,-9,[23,3,0,5]],brass(25),ink,2.8);
      path([4,-12,[19,-17,28,-29],[24,-15,3,-6]],cream);
      path([4,-4,26,-14,[19,-4,4,0]],'#fff2a7');
      path([7,1,22,-5,[19,1,7,2]],sky);
      line([5,-8,17,-15,23,-22],sky,1.7);
      oval(12,-10,2.6,2.6,sky,bronze);
      g.restore();
    }
    path([-26,-15,-26,-40,19,-50,30,-43,30,-19,18,-10],
         grad(-26,0,30,0,'#fbba4a','#c97625','#75371b'),ink,2.5);
    path([19,-44,29,-44,29,-20,19,-14],'#723926',ink,1.5);
    line([23,-40,23,-21,28,-24],crest,3);
    path([-27,-40,[-27,-52,-21,-56,-14,-56],17,-56,[30,-57,31,-44],
          19,-39,-27,-39],grad(0,-57,0,-39,'#fff4ac','#ffbd48','#b56216'),ink,2.6);
    path([7,-55,[19,-55,19,-40],30,-44,[30,-55,17,-56]],'#9d542b',bronze,1.3);
    line([-24,-48,[0,-51,15,-48]],cream,1.6);
    line([-29,-39,19,-39,31,-44],ink,5);
    line([-29,-40,19,-40,31,-45],gold,2.3);
    path([-24,-38,17,-38,17,-14,-24,-14],crest,bronze,1.8);
    // Bright folded letter, sealed with a blue memory die.
    path([-21,-35,14,-35,14,-17,-21,-17],
         grad(0,-35,0,-17,'#fffde9','#ffcc68'),bronze,1.6);
    line([-20,-18,-4,-31,13,-18],'#cc8b49',1.4);
    path([-21,-35,14,-35,-4,-22],cream,'#ad5324',1.55);
    glow(-4,-25,15,12,'#ffc633dc');
    for(let j=-1;j<2;j++) {
      line([-11,-25+3*j,3,-25+3*j],bronze,1.9);
      line([-4+3*j,-32,-4+3*j,-18],bronze,1.9);
    }
    path([-9,-30,1,-30,1,-20,-9,-20],'#17526f',ink,1.8);
    path([-8,-29,0,-29,0,-21,-8,-21],'#25e5f1',gold,1.4);
    glint(-4,-25,4,'#ffffff');
    line([-28,-13,18,-13,31,-20],ink,6);
    line([-28,-14,18,-14,31,-21],gold,2.5);
    for (const a of [-26,19]) {
      line([a,-36,a,-18],gold,2.3); oval(a,-32,2,2,cream);
    }
    path([-11,-55,-9,-59,5,-59,8,-55],brass(8),ink,2);
    path([-6,-59,-2,-67,2,-59,-2,-55],sky,ink,1.7);
    glint(-2,-61,4);
    g.restore();
    wheel(-19,-3,9); wheel(13,-3,10);
    sparks(6,47,-26,48,'#ffeb90');
  }

  // Only the rigid parts of a shade need rasterising. The cached sprite is
  // shared by all shades, independent of time, player colour and position.
  function armor() {
    path([-24,-36,-17,-59,14,-62,25,-35,13,-24,5,-16,-16,-23],'#44273a',ink,3);
    path([-17,-49,0,-40,17,-49,12,-28,0,-16,-12,-28],'#331526',ink,2);
    for (const s of sides) {
      mirror(s);
      path([12,-53,28,-59,35,-49,42,-44,32,-43,36,-34,22,-37,9,-45],
           grad(20,-58,30,-36,'#ef5248','#641b30','#2c1728'),ink,2.8);
      line([16,-51,30,-55,36,-47],'#ff7c55',2);
      line([18,-43,27,-40,34,-42],'#c6343b',2);
      path([24,-37,34,-33,31,-20,27,-26,22,-19,19,-29],'#48172d',ink,2);
      line([23,-34,29,-32,28,-28],'#ee4242',1.8);
      line([6,-32,14,-36,10,-28,5,-25],'#dc4146',1.4);
      g.restore();
    }
    path([0,-44,7,-35,0,-23,-7,-35],'#d60f36',ink,2);
    path([0,-39,3,-35,0,-28,-3,-35],'#ffbd80');
    path([-23,-54,-18,-75,0,-88,18,-75,23,-54,0,-40],'#241223',ink,3);
    for(const s of sides) {
      mirror(s);
      path([8,-73,22,-80,31,-94,30,-73,22,-58,12,-52],
           grad(20,-90,24,-53,'#ff5941','#7d1432','#251527'),ink,2.6);
      line([16,-69,26,-77,31,-91],'#ff8c64',2);
      g.restore();
    }
    path([-25,-64,-19,-80,0,-91,19,-80,25,-64,0,-71],
         grad(-22,0,22,0,'#9a2c37','#4d152e','#28182a'),ink,2.4);
    line([-19,-77,0,-87,14,-78],'#f55b57',1.6);
    path([0,-97,7,-77,0,-68,-7,-77],'#ad1730',ink,2.1);
    path([0,-91,3,-78,0,-73,-3,-78],'#ff8664');
    // The two halves of the porcelain face no longer line up.
    path([-23,-68,-6,-73,0,-67,-5,-60,0,-56,-4,-49,-2,-41,-15,-49,-22,-56],
         grad(-18,-70,0,-43,'#fff1c7','#d69279'),ink,2.6);
    path([4,-70,20,-68,22,-58,13,-47,3,-42,1,-50,6,-57,1,-61,6,-65],
         grad(3,-61,21,-57,'#f5c5ac','#a75d60'),ink,2.6);
    line([-22,-59,-15,-57,-13,-53,-9,-51],'#773e46',1.3);
    line([20,-61,14,-61,12,-66,9,-67],'#773e46',1.3);
    for (const s of sides) {
      mirror(s);
      path([4,-59,18,-65,14,-56,6,-54],'#27091c',ink,1.7);
      glow(11,-59,16,10,'#ff162aeb');
      line([7,-57,15,-61],'#ffdfac',2.6); g.restore();
    }
  }
  function echo() {
    const w=sin(3.1*t);
    shadow(22); glow(0,-30,50,43,'#f018302e');
    g.save(); g.translate(0,-1.6-2.1*w);
    path([-16,-37,[-29,-8,6,-22,-4+w*5,1],[13+w*4,-8,23,-22,16,-37]],
         grad(0,-35,0,1,'#1d0d24','#9f1434','#f9264400'));
    line([-11,-26,[-21,-10,6,-14,-3+w*5,-4]],'#ff4656',1.7);
    path([-10,-50,[-30,-53,-31,-71+4*w,-48,-65+6*w],-40,-61+6*w,
          -47,-57+5*w,[-31,-61+3*w,-29,-38,-12,-43]],'#d9233a',ink,1.7);
    if (drawEmbersModel.echoSprite === undefined) {
      const doc = g.canvas && g.canvas.ownerDocument;
      const layer = typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(288,264) :
                    doc ? doc.createElement('canvas') : null;
      if (layer) { layer.width=288; layer.height=264; }
      const brush = layer && layer.getContext('2d');
      if (brush) {
        const target=g;
        g=brush; g.scale(3,3); g.translate(48,102); g.lineJoin=g.lineCap='round';
        armor(); g=target;
      }
      drawEmbersModel.echoSprite = brush ? layer : null;
    }
    if (drawEmbersModel.echoSprite) g.drawImage(drawEmbersModel.echoSprite,-48,-102,96,88);
    else armor();
    sparks(12,48,-3,86,'#ff4656',true);
    g.restore();
  }

  function portal() {
    const red='#ff4440', ember='#ff9965', w=sin(t*2);
    shadow(40); glow(0,-38,55,61,'#ff163496');
    glow(0,0,51,13,'#ff0727d6');
    oval(0,-2,36,8,'#3a0929',red,1.4);
    oval(0,-3,26,5,'#16091a',ember,1.4);
    for(const s of sides) {
      mirror(s);
      const j=s>0?6:0;
      path([16,-2,26,-42,41,-73+j,39,-48,46,-49,35,-27,35,-8],
           grad(18,-38,41,-22,'#ca2436','#4c1632','#20172c'),ink,2.5);
      path([26,-41,41,-73+j,35,-45,26,-21],'#833447');
      line([22,-19,27,-41,40,-70+j],red,1.8);
      line([36,-38,31,-28,35,-28,32,-17],'#ff6157',1.6);
      path([26,-6,36,-21,43,-12,37,-3,33,0],'#4d1f31',ink,1.7);
      path([26,-6,36,-21,35,-13,31,-6],'#b13644');
      g.restore();
    }
    // Slipping plates expose a vertical seam of molten light.
    g.save(); g.transform(1,0,-.09,1,0,0);
    path([-14,0,[-40,-27,-19,-67,1,-97+3*w],[0,-74,22,-68,18,-50],25,-57,
          [27,-28,17,-11,12,-2]],'#780d32',ink,2.6);
    path([-14,-1,[-31,-24,-22,-54,0,-89+3*w],-1,-70,11,-63,9,-56,18,-51,
          [23,-28,9,-14,12,-3]],grad(0,-80,0,-2,'#cf0026','#ff3a2b','#ff9554'),red,2);
    path([-10,-2,-20,-26,-12,-36,-16,-48,-5,-61,-2,-74,1,-55,8,-56,6,-45,15,-41,
          11,-27,14,-25,6,-15,9,-3],grad(0,-60,0,-3,'#51032b','#11091c','#24091f'),ember,1.7);
    line([-13,-13,-17,-26,-9,-35,-12,-47,-6,-55],'#ec1741',2);
    for (const s of sides) {
      mirror(s);
      line([2,-32+w,8,-35+w],'#ff3f41',3.1);
      line([3,-32+w,7,-34+w],cream,1.15); g.restore();
    }
    g.restore();
    glow(0,-3,24,7,'#ff573caa');
    sparks(19,43,0,96,red,true);
    for(let j=0;j<3;j++) {
      const a=2*t+j*tau/3, b=3+6*sin(a);
      line([31*cos(a),b,31*cos(a+.62),3+6*sin(a+.62)],ember,1.5);
    }
  }

  g.save();
  g.translate(x,y); g.scale(size/100,size/100);
  g.lineJoin=g.lineCap='round';
  switch (kind) {
    case 'ark': ark(); break;
    case 'tower': tower(); break;
    case 'echo': echo(); break;
    case 'portal': portal(); break;
    case 'core': core(); break;
  }
  g.restore();
}
