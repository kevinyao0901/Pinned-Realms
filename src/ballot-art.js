// Royal ballot coffer. The origin is the middle of its bottom edge.
function drawBallot(g, x, y, width, clock, teamColor, progress, contested) {
  if (!(width > 0)) return;
  const small = width < 45;
  const t = clock || 0, p = Math.max(0, Math.min(1, progress || 0));
  const tint = teamColor || '#73c5e7', sin = Math.sin;
  const ink = '#15152a', brass = '#834225', amber = '#e18c34';
  const gold = '#ffd065', light = '#fff0ae', paper = '#fff8dc';
  const night = '#143354';

  function paint(fill, stroke, w) {
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = w || 1; g.stroke(); }
  }
  function shape(a, fill, stroke, w) {
    g.beginPath();
    g.moveTo(a[0], a[1]);
    for (let j = 2; j < a.length;) {
      const z = a[j++];
      if (typeof z === 'number') g.lineTo(z, a[j++]);
      else if (z.length === 4) g.quadraticCurveTo(...z);
      else g.bezierCurveTo(...z);
    }
    if (fill) g.closePath();
    paint(fill, stroke, w);
  }
  function line(a, col, w) { shape(a, null, col, w); }
  function oval(a,b,u,v,fill,edge,w) {
    g.beginPath(); g.ellipse(a,b,u,v,0,0,2*Math.PI); paint(fill,edge,w);
  }
  function box(a,b,u,v,fill) {
    g.fillStyle=fill; g.fillRect(a,b,u,v);
  }
  function grad(a,b,u,v,...colors) {
    const f=g.createLinearGradient(a,b,u,v);
    colors.forEach((col,j)=>f.addColorStop(j/(colors.length-1),col));
    return f;
  }
  function trim(a,b) { return grad(a,0,b,0,'#b9662c',gold,light,'#f4ae42','#985125'); }
  function sparkle(a,b,r) {
    shape([a,b-r,a+.2*r,b-.2*r,a+.8*r,b,a+.2*r,b+.2*r,a,b+r,
           a-.2*r,b+.2*r,a-.8*r,b,a-.2*r,b-.2*r],paper);
  }
  function gem(a,b,r,col) {
    shape([a-r,b,a,b-r*1.3,a+r,b,a,b+r*1.3],col,ink,1.45);
    shape([a-r*.78,b,a,b-r,a,b+.75],'#ffffff99');
    shape([a,b+.75,a+r*.74,b,a,b+r],'#1c143052');
  }

  function standard(s) {
    const d=sin(t*(contested?5.3:2.6)+s);
    const flag=contested ? (s<0?'#ff542f':'#ee2b46') : tint;
    g.save(); g.scale(s,1);
    if (small) {
      shape([21,-60,25,contested?-84:-76,47,(contested?-85:-74)+3*d,
             43,-59,47,contested?-39:-45,25,-49],
            flag,ink,4.2);
      if (contested) {
        line([31,-81,41,-72],paper,3.6);
        line([41,-81,31,-72],paper,3.6);
      } else line([27,-72,43,-70+3*d],light,3.6);
    } else {
      line([24,-54,26,-81],ink,4.5); line([24,-54,26,-81],gold,1.9);
      oval(26,-81,2.4,2.4,light,ink,1.35);
      const tip=contested?-38+3*d:-45+2*d, peak=(contested?-86:-76)+3*d;
      const cloth=[26,-78,[36,peak-7,41,peak+1,48,peak],
                   46,-62+2*d,48,tip,39,tip-6,35,tip-2,26,-52];
      shape(cloth,flag,ink,2.4);
      shape(cloth,grad(27,0,47,0,'#0b123465','#fffddb3d','#2f0a2d4d'));
      line([28,-76,[37,peak-4,40,peak+4,45,peak+3],43,-60+d,45,tip-6],light,1.55);
      if (contested) {
        line([32,-81,41,-73],ink,4.8); line([41,-81,32,-73],ink,4.8);
        line([32,-81,41,-73],paper,2.8); line([41,-81,32,-73],paper,2.8);
        shape([40,-48,46,tip-1,40,tip-5],gold,brass,.7);
      } else {
        gem(35,-64,4.6,night); sparkle(35,-64,3.6);
      }
    }
    g.restore();
  }

  function crown() {
    // The crown sits on the far rim of the lid behind the voting slot.
    if (small) {
      shape([-22,-71,-27,-87,-11,-79,-2,-94,7,-79,23,-87,18,-71],
            gold,ink,4.4);
      shape([-7,-79,-2,-86,3,-79,-2,-73],tint,ink,2.8);
      return;
    }
    g.save(); g.translate(-1,0);
    shape([-20,-70,-24,-85,-12,-79,-8,-83,0,-92,8,-83,12,-79,
           24,-85,20,-70],trim(-22,22),ink,2.4);
    shape([-15,-73,-20,-81,-11,-77,-6,-82,0,-88,8,-80,
           12,-77,20,-81,15,-73],tint,brass,1.1);
    line([-21,-71,[0,-75,21,-71]],brass,5);
    line([-20,-72,[0,-76,20,-72]],gold,3);
    for(const s of [-1,1]) {
      oval(s*24,-85,2.6,2.6,gold,ink,1.4);
      oval(s*24-.5,-86,.95,.95,paper);
      line([s*17,-74,s*11,-78,s*6,-75],light,1.4);
    }
    gem(0,-80,5.3,contested?'#ff4356':'#1cd7eb');
    sparkle(-1,-82,2.4+sin(t*3)*.9);
    g.restore();
  }

  function mini() {
    shape([-39,-56,-30,-69,36,-69,41,-57,39,-15,32,-4,-34,-4,-39,-13],
          gold,ink,5);
    shape([-35,-53,30,-53,30,-11,-35,-11],tint,ink,3.8);
    box(32,-52,5,38,brass);
    shape([-26,-46,21,-46,21,-16,-26,-16],night,ink,3);
    if (p>0) {
      const base=-17, rise=28*p;
      box(-24,base-rise,43,rise,light);
      for(let i=8;i<rise;i+=8) line([-24,base-i,19,base-i],amber,2);
    }
    line([-20,-62,19,-62],ink,6.5);
    line([-32,-51,27,-51],light,2.7);
    line([-32,-9,28,-9],amber,3.5);
    shape([-10,-12,-3,-19,4,-12,-3,-5],tint,ink,2.8);
  }

  function votes() {
    // The pane clips a rising stack, so the fill height is truly continuous.
    const windowEdge=[-25,-47,18,-47,18,-19,14,-15,-22,-15,-25,-19];
    shape(windowEdge,grad(-22,-47,14,-14,'#081e3cea','#174666ca','#2f7991bd'),ink,3.5);
    g.save(); g.clip();
    if(p>0) {
      const top=-15-32*p;
      box(-26,top+1,45,32,'#af6f38');
      for(let j=0;j<5;j++) {
        const b=top+j*7;
        if(b>-13) break;
        const offset=j%2?-6:1;
        for(let k=-1;k<4;k++) {
          const a=-25+offset+14*k;
          shape([a,b+1,a+13,b,a+14,b+7,a+1,b+8],
                j%2?'#f5c87a':paper,'#895235',.95);
          line([a+.2,b+1,a+7,b+5,a+13,b+.2],'#b2673e',.86);
          oval(a+7,b+4.3,1.25,1.25,(j+k)%2?'#cf4033':'#287c94');
        }
      }
    }
    shape([-25,-44,-15,-47,-7,-47,-26,-20],'#cefaff30');
    shape([9,-49,14,-49,-9,-14,-15,-14],'#d7fafd26');
    line([-24,-19,-24,-46,16,-46],'#a5eeff91',1.5);
    g.restore();
    shape(windowEdge,null,'#fdca5a',1.35);
  }

  function coffer() {
    // Narrow side, inlaid front, two stepped feet.
    shape([26,-55,39,-64,39,-15,28,-7],grad(30,-54,41,-11,'#733829','#c07628','#6b3323'),ink,2.3);
    shape([30,-51,36,-56,36,-22,30,-18],tint,ink,1.4);
    shape([30,-51,36,-56,36,-22,30,-18],'#29133370');
    line([34,-49,34,-26],gold,1.25);
    shape([-36,-56,29,-56,29,-8,-36,-8],trim(-36,29),ink,2.3);
    shape([-32,-52,25,-52,25,-12,-32,-12],tint,brass,1.4);
    shape([-32,-52,25,-52,25,-12,-32,-12],
          grad(0,-52,0,-12,'#16183975','#ffffff16','#16092975'));
    votes();
    for(const s of [-1,1]) {
      g.save(); g.translate(-3.5,0); g.scale(s,1);
      line([29,-15,31,-51],brass,2);
      line([29,-14,30,-49],light,1.2);
      gem(25.5,-32,2.95,tint);
      for(const b of [-42,-22]) {
        shape([23,b,[22,b-5,27,b-7],[29,b-3,23,b]],gold,brass,.95);
        line([25,b+2,26,b-4],light,1.1);
      }
      g.restore();
    }
    shape([-40,-11,-35,-15,28,-15,38,-22,42,-17,42,-11,29,-3,-39,-3],
          trim(-40,40),ink,2.6);
    shape([29,-3,29,-11,42,-17,42,-11],'#7e3827',ink,1.35);
    line([-38,-11,29,-11,41,-18],light,1.8);
    line([-36,-6,26,-6],brass,1.9);
    for(const a of [-33,-21,15,25]) oval(a,-9,1.4,1.4,light,brass,.9);
    // Enamel wings and a faceted seal on the front rail.
    for(const s of [-1,1]) {
      g.save(); g.translate(-4,0); g.scale(s,1);
      shape([4,-8,5,-16,[13,-13,20,-19],16,-13,20,-14,[13,-7,4,-8]],gold,ink,1.35);
      line([7,-11,13,-12,16,-14],brass,1); g.restore();
    }
    oval(-4,-13,8.2,8.2,trim(-12,4),ink,1.5);
    gem(-4,-13,5.2,tint); sparkle(-5,-15,2.5);
    // Bevelled lid and the slit where the envelope is swallowed.
    shape([-41,-59,-32,-72,37,-72,42,-66,42,-60,30,-52,-40,-52],
          trim(-42,42),ink,2.6);
    shape([-41,-59,-31,-71,36,-71,40,-66,30,-58],
          grad(-18,-72,-18,-58,'#be772c','#fff1a1','#db8a33'),brass,1.4);
    shape([30,-58,41,-66,41,-60,30,-53],'#99502a',brass,1);
    line([-36,-58,30,-58,40,-65],paper,1.65);
    shape([-24,-62,-20,-67,21,-67,17,-62],ink,brass,1.45);
    line([-24,-61,17,-61,21,-66],light,1.15);
    for(const a of [-33,-27,20,26]) oval(a,-55,1.1,1.1,brass);
    sparkle(-33,-58,3.8+sin(2*t)*1.4);
  }

  function dove() {
    // The courier holds the envelope until it crosses the centre of the slot.
    const u=(t*.28+.2)%1;
    const pos=q=>30-63*q*q;
    const lift=q=>-96-2*sin(q*6.2831853);
    const drop=.51, landing=.67, flutter=sin(12*t);
    g.save();
    g.globalAlpha*=Math.max(0,Math.min(1,u*13,(1-u)*13));
    if(u<landing) {
      const a=Math.min(drop,u), f=Math.max(0,(u-drop)/(landing-drop));
      g.save();
      g.beginPath(); g.rect(-50,-114,100,50); g.clip();
      g.translate(pos(a)-14+f,lift(a)+7+32*f*f);
      g.rotate((1-f)*(.12+sin(t*4)*.12));
      shape([-8,-5,8,-5,8,5,-8,5],paper,ink,small?2.8:1.4);
      line([-7,-4,0,1,7,-4],brass,small?1.9:1.1);
      oval(0,1,1.75,1.75,'#c42330'); g.restore();
    }
    g.translate(pos(u),lift(u));
    if(small) {
      shape([-14,0,-10,-6,-4,-5,2,-12+5*flutter,5,-2,15,-4,
             10,4,2,4,4,10,-6,5],paper,ink,3.1);
      oval(-8,-2,1.5,1.5,ink);
    } else {
      const tip=-8+5*flutter;
      shape([-5,-1,[-9,-9,-3,tip-1],2,tip+6,4,2],'#a4c9df',ink,1.3);
      shape([-12,0,[-12,-6,-6,-8,-3,-3],[3,-3,8,0,16,-5],
             13,0,17,2,10,3,[3,8,-6,6,-9,2]],paper,ink,1.7);
      shape([-5,1,[1,5,6,2,12,1],[8,7,-2,7,-5,1]],'#9cbbd5');
      shape([-10,-2,-16,1,-10,2],gold,brass,1);
      oval(-8,-2,1.27,1.27,ink);
      shape([-3,-1,[1,tip,8,tip-1,14,tip-1],10,tip+3,14,tip+3,
             10,tip+6,12,tip+6,[4,3,-3,-1]],
            grad(3,tip,3,2,paper,'#d1e7ea'),ink,1.4);
      line([2,0,9,tip+2],'#81aabc',1);
    }
    g.restore();
  }

  g.save(); g.translate(x,y); g.scale(width/100,width/100);
  g.lineJoin=g.lineCap='round';
  oval(1,-5,41,5,'#070c208c');
  standard(-1); standard(1);
  crown();
  if(small) mini(); else coffer();
  dove();
  g.restore();
}
