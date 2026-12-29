// Four views of Tideport on the morning after the last backup.
// Paint once at the destination pixel ratio. All coordinates are in 720 x 230.
function drawBackupFinale(g, hero, outcome) {
  const lost = outcome === 'lost', secret = outcome === 'secret', won = !lost && !secret;
  const {sin, cos, PI} = Math;
  const ink='#21172a', dark='#120f20', gold='#edac51', silk='#ffe5a2', white='#fff8ca';
  const wood='#562528', lip='#a65d35', mist='#f7e8cb';
  let state=382754+hero*301;
  function rand(n=1) {
    state=(Math.imul(1664525,state)+1013904223)>>>0;
    return (state/4294967296)*n;
  }
  const jitter=n=>rand(n*2)-n, pick=xs=>xs[Math.floor(rand(xs.length))];
  function grad(x,y,a,b,...colors) {
    const f=g.createLinearGradient(x,y,a,b);
    colors.forEach((c,j)=>f.addColorStop(j/(colors.length-1),c));
    return f;
  }
  const v=(a,b,...cs)=>grad(0,a,0,b,...cs);
  const h=(a,b,...cs)=>grad(a,0,b,0,...cs);
  const brass=r=>h(-r,r,'#834032','#ffc863','#fff7ba','#c97632','#723332');
  function finish(fill,edge,w) {
    if(fill) { g.fillStyle=fill; g.fill(); }
    if(edge) { g.strokeStyle=edge; g.lineWidth=w||1; g.stroke(); }
  }
  function p(a,fill,edge,w) {
    g.beginPath(); g.moveTo(a[0],a[1]);
    for(let j=2;j<a.length;) {
      const q=a[j++];
      if(typeof q==='number') g.lineTo(q,a[j++]);
      else if(q.length===4) g.quadraticCurveTo(...q);
      else g.bezierCurveTo(...q);
    }
    if(fill) g.closePath();
    finish(fill,edge,w);
  }
  function l(a,edge,w) { p(a,null,edge,w); }
  function r(x,y,a,b,col) { g.fillStyle=col; g.fillRect(x,y,a,b); }
  function o(x,y,a,b,fill,edge,w) {
    g.beginPath(); g.ellipse(x,y,a,b,0,0,2*PI); finish(fill,edge,w);
  }
  function at(x,y,sx=1,sy=sx,angle=0) {
    g.save(); g.translate(x,y); if(angle) g.rotate(angle); g.scale(sx,sy);
  }
  function end() { g.restore(); }
  function glow(x,y,rx,ry,col) {
    at(x,y,rx,ry);
    const f=g.createRadialGradient(0,0,0,0,0,1);
    f.addColorStop(0,col); f.addColorStop(1,'rgba(0,0,0,0)');
    r(-1,-1,2,2,f); end();
  }
  function sparkle(x,y,k,col=white) {
    p([x,y-k,x+.14*k,y-.14*k,x+.8*k,y,x+.14*k,y+.14*k,x,y+k,
       x-.14*k,y+.14*k,x-.8*k,y,x-.14*k,y-.14*k],col);
  }
  function dust(x,y,w,h,n,col) {
    for(let j=0;j<n;j++) {
      const a=x+rand(w),b=y+rand(h),s=.29+rand(1);
      if(!lost && j%11===0) sparkle(a,b,s*3.6,col);
      else o(a,b,s,s*.8,col);
    }
  }
  function lamp(x,y,k,color='#d34928') {
    at(x,y,k);
    l([0,-25,0,-10],ink,1.5);
    l([0,9,0,28],'#c33c2d',2.8); l([-.6,10,-.6,26],gold,.85);
    o(0,15,2,2,gold,ink,.5);
    o(0,0,11,12,color,ink,1.8);
    glow(0,0,24,26,'#ff8e2696');
    o(0,0,7,11,'#ffad34c9'); o(0,0,3,10,'#ffe77c');
    for(const s of [-1,1]) {
      l([s*4,-10,[s*8,0,s*4,10]],'#9b391caa',1);
      r(-5,s*11-1.5,10,3,wood); r(-5,s*11-.4,10,.8,gold);
    }
    end();
  }
  function sky(sx,sy,horizon) {
    const cols=lost?['#343960','#8581a7','#efb18d','#ffcaa1']:
               secret?['#694371','#e67b68','#ffb65c','#ffeb9d']:
                      ['#567ea9','#efa079','#ffcb7c','#fff1b0'];
    r(0,0,720,230,v(0,horizon,...cols));
    for(let j=0;j<35;j++) {
      const a=rand(720), b=rand(horizon*.87), w=rand(73)+12;
      p([a-w,b,a-w*.52,b-2,a-w*.3,b-6,a,b-4,a+w*.28,b-2,a+w,b,
         a+w*.4,b+2,a-w*.7,b+1],j%2?'#ffefc21f':'#5b41722a');
    }
    glow(sx,sy,156,110,lost?'#f59b7f68':'#ffda75df');
    if(!lost) {
      o(sx,sy,secret?23:18,secret?23:18,'#fffbc3');
      glow(sx,sy,68,68,'#fff79973');
    }
    for(let i=0;i<3;i++) {
      const a=[0,horizon+4];
      for(let x=0;x<740;x+=19) {
        const d=Math.min(1,Math.abs(x-sx)/135);
        a.push(x,horizon-6-(2-i)*5-(20+sin(x*.045+i)*7+rand(12))*d+rand(5));
      }
      p([...a,740,horizon+5],['#63507845','#6a526f4d','#48466869'][i]);
    }
    glow(sx,horizon-4,250,42,lost?'#ffdcb356':'#ffe3a37d');
  }
  function boards(y,slope) {
    at(0,y,1,1,slope);
    r(0,0,735,136,v(0,80,'#8c5240','#552d2c','#261a25'));
    for(let j=0;j<4;j++) {
      r(0,23*j,735,2,ink); r(0,23*j+2,735,1,'#d48b4f');
      for(let i=0;i<35;i++) {
        const a=rand(710),b=23*j+rand(19)+4;
        l([a,b,[a+rand(40),b+jitter(2),a+21+rand(59),b]],i%2?'#da8c4933':'#160e1e63',.58+rand(1.2));
      }
    }
    end();
  }

  function grinder() {
    sky(347,78,112);
    r(0,110,720,100,v(110,193,lost?'#968798':'#d9956d','#5c7791','#203e61'));
    glow(350,115,101,90,lost?'#fdb69366':'#ffe18ece');
    for(let j=0;j<470;j++) {
      const a=120+rand(453),b=111+rand(66),u=Math.abs(a-348)<rand(72);
      r(a,b,rand(17)+1,.5+rand(1.1),u?'#fff49eac':j%3?'#19294754':'#ffd0a158');
    }
    for(let x=0;x<294;x+=9) {
      const b=91+rand(13);
      r(x,b,12,114-b,'#484668'); p([x-2,b,x+6,b-5,x+14,b],'#553f55');
      r(x+2,b+2,2,3,'#ffc477');
    }
    p([0,107,153,103,197,110,252,109,276,114,301,115,321,119,0,132],'#29374c');
    // The lighthouse and its copper viewing gallery.
    at(227,110,.94);
    p([-18,0,-11,-61,11,-61,18,0],h(-17,18,'#3d445c','#b28173','#ffe8b1'),ink,1.6);
    for(const b of [-50,-31,-13]) {
      l([-13,b-5,12,b+2],'#903635',6);
      l([-11,b-5,12,b+1],'#e97b45',1.6);
    }
    for(let i=0;i<3;i++) r(-3,-51+17*i,4,6,ink);
    r(-17,-63,34,5,ink); r(-16,-62,32,1,gold);
    r(-10,-79,20,16,ink); r(-8,-79,16,16,'#ffdc7d');
    p([-14,-78,-7,-83,0,-94,7,-83,14,-78],'#563549',ink,1.7);
    l([-12,-79,12,-79],gold);
    for(let a=-15;a<=15;a+=5) r(a,-69,1.4,7,ink);
    l([-16,-68,16,-68],ink,1.1);
    glow(0,-71,36,29,'#ffb922b8'); o(0,-71,4,6,white);
    p([3,-74,226,-69,226,-40,2,-69],h(0,226,'#ffe99180','#fff9c100'));
    end();
    // Hinged upper-storey shutters open onto the narrow quay.
    function facade(x,y,w,level,c) {
      at(x,y,w,w);
      r(-47,-level,94,level,v(-level,0,c,'#362532'));
      for(let b=-level+9;b<-4;b+=42) {
        for(let a=-34;a<40;a+=29) {
          r(a-3,b-2,22,26,ink); r(a,b,16,20,b<-33?'#ffc061':'#a36250');
          r(a+6,b,2,20,wood); r(a,b+7,16,2,wood);
          r(a-4,b+21,24,3,wood); r(a-4,b+21,24,.8,gold);
        }
        r(-47,b+28,94,4,wood);
      }
      for(const a of [-45,-12,17,43]) r(a,-level,3,level,'#332232');
      p([-57,-level,[-29,-level-4,-23,-level-20],24,-level-20,
         [31,-level-4,56,-level],43,-level+5,-45,-level+5],'#243250',ink,2);
      l([-52,-level,[-11,-level+4,51,-level]],'#b89972',1.7);
      r(-48,-6,96,8,ink);
      end();
    }
    facade(488,127,.73,70,'#c26849'); facade(549,140,.93,102,'#9d5047');
    facade(636,148,1.23,109,'#994b3e'); facade(710,162,.78,70,'#573950');
    facade(64,130,1.35,102,'#723646'); facade(140,119,.79,73,'#975041');
    p([438,128,562,130,720,144,720,185,303,179,397,157],v(128,180,'#86564a','#342336'));
    for(let j=0;j<14;j++) l([436-j*8,128+j*3.6,720,146+j*4],'#fab57857',1.4);
    for(let a=0;a<6;a++) {
      const x=437-22*a,y=128+7*a;
      r(x,y-9,5,16,ink); o(x+2.5,y-9,3.2,1.2,'#b77749');
    }
    r(602,44,47,40,ink); r(606,46,39,36,won?'#ffbd61':'#694454');
    if(won) {
      glow(624,62,41,42,'#ffa53786');
      p([604,45,583,39,583,86,604,81],wood,ink,1.8);
      p([649,45,672,38,672,87,649,81],wood,ink,1.8);
      for(let j=0;j<5;j++) l([586,46+j*7,601,50+j*6],'#b16f46',1.8);
      o(626,61,7,8,ink); p([611,82,[613,67,627,67],[641,68,641,82]],ink);
      l([615,78,605,65,602,53],ink,4);
    }
    l([574,43,[477,65,405,23]],ink,1);
    for(let j=0;j<5;j++) {
      const a=456+j*20,b=39+sin(j*.61)*5;
      p([a,b,a+14,b+2,a+12,b+15+j%2*7,a+1,b+13],j%2?'#b45740':'#e4be8d',wood,.8);
    }
    lamp(153,76,.9); lamp(568,94,.83); lamp(699,53,1.32);
    if(lost) {
      // One answering call from the water.
      at(353,141,.96);
      p([-12,0,[-14,-23,-18,-29,-41,-36],[-58,-43,-64,-56,-73,-61],
         [-45,-62,-18,-59,0,-44],[21,-61,49,-62,72,-57],[52,-53,59,-40,34,-34],
         [13,-28,12,-14,12,0]],v(-62,0,'#184270','#0d2a50','#217a96'),ink,2);
      l([-70,-60,[-45,-62,-18,-57,0,-43],[18,-58,48,-62,70,-57]],'#9ee4ee',2.6);
      l([-58,-53,[-30,-45,-10,-53,-7,-19]],'#5383a5',2);
      l([9,-16,[12,-41,20,-49,54,-51]],'#6697b6',2);
      for(let j=0;j<44;j++) {
        const x=jitter(55),y=-rand(22)*(1-Math.abs(x)/60);
        o(x,y,1+rand(2.6),rand(1.9),'#b9e4eecc');
      }
      for(let i=0;i<9;i++) l([jitter(55),rand(7),jitter(56),rand(6)],'#8fb9d2',1.2);
      end();
    } else {
      for(let j=0;j<3;j++) {
        const a=300+j*36,b=41+jitter(17);
        l([a-10,b-2,[a-1,b-1,a,b+4],[a+3,b-2,a+9,b-2]],'#5b3a42',1.8);
      }
      p([302,127,335,127,329,132,310,132],ink);
      p([320,126,320,103,305,126],mist,wood,.6);
    }
    boards(183,-.026);
    // Cast iron foot wheel and a wet grindstone in cross section.
    at(128,149,1);
    p([-97,65,-53,-14,48,-12,87,66,66,67,32,8,-41,8,-76,67],lip,ink,3);
    o(9,1,61,61,'#36313b',ink,3);
    o(0,0,61,61,v(-62,61,'#ada697','#71696b','#373040'),ink,2.4);
    for(let j=0;j<7;j++) o(0,0,57-j*5,57-j*5,null,j%2?'#d4ca9a59':'#20172952',.9);
    for(let j=0;j<200;j++) {
      const a=rand(PI*2),b=rand(40)+16;
      o(cos(a)*b,sin(a)*b,.4+rand(.9),.6,j%2?'#25182c62':'#dcc8916b');
    }
    o(0,0,15,15,brass(15),ink,3); o(0,0,8,8,wood,ink,2);
    l([0,0,-37,29,-54,26],ink,9); l([0,-1,-37,27,-54,24],'#c88648',3);
    o(-54,26,9,7,wood,ink,1.5);
    r(-83,35,151,11,wood); r(-83,35,151,2,gold);
    for(const a of [-69,20,58]) o(a,40,2.6,2.6,gold,ink);
    end();
    // Blue work cloth, round-tipped scissors, thread and a tiny thimble.
    p([246,194,653,140,735,183,735,238,302,236],h(248,708,'#215983','#164b74','#12354f'),ink,2);
    l([255,195,647,144,719,183],'#72d1db',2);
    for(let i=0;i<25;i++) l([267+14*i,196-i*1.83,272+14*i,195-i*1.83],gold,1.3);
    at(477,181,1,.84,-.175);
    o(6,8,141,29,'#090b1d99');
    for(const s of [-1,1]) {
      at(0,0,1,s);
      const metal=v(-14,28,'#284b64','#8daec1','#faffeb','#63879b');
      const blade=secret?[-31,-14,8,-6,121,13,[137,16,129,24],[125,28,118,26],
                          0,6,-32,-5]:[-31,-14,8,-6,134,22,8,7,-32,-5];
      p(blade,metal,ink,2.6);
      l([7,0,118,19],white,2.3);
      l([-17,-4,-59,-21,-75,-19],ink,13);
      l([-17,-4,-59,-21,-75,-19],gold,7);
      o(-83,-23,30,17,'#0c243d',ink,14);
      o(-83,-23,30,17,null,secret?'#ffd052':'#d48338',9);
      o(-83,-23,31,18,null,silk,2);
      l([-91,-39,[-72,-43,-59,-33]],white,2.2);
      if(secret) {
        o(-112,-21,6,6,'#49dcec',ink,1.8); o(-112,-23,2,2,white);
        sparkle(124,19,5);
      }
      end();
    }
    o(0,0,11,11,brass(11),ink,2.8); o(0,0,6,6,'#ffeb94',wood,1.5);
    l([-3,3,3,-3],wood,1.8); sparkle(8,-6,5);
    end();
    at(659,169,1);
    o(0,16,23,7,wood,ink,2); r(-17,-12,34,28,h(-17,17,'#652034','#f34e39','#992237'));
    for(let j=0;j<7;j++) l([-16,-9+3*j,[0,3*j-4,17,-9+3*j]],'#ff9965',.84);
    o(0,-12,22,6,lip,ink,1.8); o(0,-13,7,3,ink);
    l([-9,7,[-22,25,-61,29,-37,35],[-5,42,5,21,28,37]],'#f46c48',1.8); end();
    at(271,186,1,1,.16);
    p([-8,11,-6,-10,[0,-16,7,-10],10,11,[0,17,-8,11]],brass(9),ink,1.5);
    for(let b=0;b<4;b++) for(let a=0;a<3;a++) o(a*4-3,b*4-7,.85,1,wood);
    end();
    if(secret) {
      glow(438,167,182,63,'#ffbc533e'); dust(197,95,466,118,43,'#ffedacd4');
    }
  }

  function theater() {
    const cut=lost?'#292139':'#56242d', edge='#8a4429';
    const mx=secret?388:lost?358:351, my=secret?88:lost?128:139;
    r(0,0,720,230,lost?v(0,212,'#674a68','#dd9577','#e7bd8c','#85576b'):
                         v(0,220,'#af5438','#ef9c51','#fbd67a','#c05d38'));
    glow(344,100,337,193,'#fff0a5f5');
    for(let j=0;j<370;j++) {
      const a=rand(696),b=rand(224);
      l([a,b,a+rand(17),b+jitter(2)],j%2?'#75364215':'#fff5b920',.6);
    }
    for(let i=0;i<3;i++) {
      const a=[20,228];
      for(let j=0;j<40;j++) {
        const x=j*18+16,b=127+i*29+sin(x*.024+i)*20+rand(20);
        a.push(x,b);
      }
      p([...a,720,230],['#9e425227','#9c4b403b','#75334669'][i]);
    }
    for(let j=0;j<8;j++) {
      const x=112+rand(467),y=32+rand(146);
      l([x-30,y,x-8,y,[x+1,y,x+1,y-6],[x+1,y-15,x-12,y-14],
         [x-18,y-10,x-13,y-6],[x-9,y-4,x-8,y-8]],'#ffefac78',2.2);
      l([x-8,y+5,[x+11,y+6,x+5,y-8]],'#ffefac78',1.5);
    }
    // The standing screen has two gilded lattice wings.
    for(const s of [-1,1]) {
      at(s===1?0:720,0,s,1);
      r(0,0,71,229,'#391826'); r(17,0,42,225,'#b75939');
      for(let a=0;a<3;a++) for(let b=0;b<9;b++) {
        const x=20+14*a,y=b*25;
        p([x,y,x+7,y+12,x,y+25,x-7,y+12],'#3c1727',gold,1);
      }
      r(60,0,13,224,h(60,73,wood,gold,wood));
      end();
    }
    // A flat, articulated hide puppet. The five familiar fingers and the
    // sixth hooked finger are one continuous cut-out except in the lost view.
    const hand=[175,219,169,182,[146,171,133,149],102,120,
                [86,105,97,100,108,105],146,126,
                122,66,[118,53,132,49,138,60],168,108,
                161,41,[161,25,178,25,181,41],194,101,
                211,39,[216,25,230,32,229,45],220,105,
                258,58,[267,48,279,58,273,71],248,114];
    if(!lost) hand.push(300,83,[322,69,336,78],[350,85,342,94,335,91],
                       [319,86,308,97],265,132);
    hand.push([253,158,229,178],229,220);
    p(hand,cut,ink,2.3);
    if(!lost) {
      const joints=[[107,111,149,137],[132,62,170,124],[171,42,193,119],
                    [220,44,216,115],[265,64,232,123],[320,85,256,128]];
      for(const [x,y,a,b] of joints) {
        l([x,y,a,b],'#ab4a2b',5.5); l([x,y,a,b],'#ffb95b',1.4);
        o((a+x)/2,(b+y)/2,4.1,4.1,edge,ink,1.4);
        o((a+x)/2,(b+y)/2,1.7,1.7,silk);
      }
      at(202,144);
      for(let j=0;j<9;j++) {
        g.rotate(PI*2/9);
        p([0,11,[-10,19,-4,26,0,29],[5,26,9,18,0,11]],'#ffaa41',ink,1.6);
        o(0,23,1.7,2.6,wood);
      }
      o(0,0,11,11,'#fdba4e',ink,2); o(0,0,6,6,'#b43525'); o(0,0,2.6,2.6,white);
      end();
      p([169,176,233,175,237,186,166,188],gold,ink,2.2);
      for(let j=0;j<7;j++) o(175+j*9,181,2,2,wood);
      for(let j=0;j<5;j++) l([179+j*10,191,184+j*10,213],'#c05d36',3);
    } else {
      // Another hand lends its thumb to the little finger.
      p([367,220,345,192,[323,183,312,157],286,117,
         [269,104,261,77,274,76],[287,76,293,97],330,123,
         [342,129,346,149],368,174,[386,174,400,185],433,220],
         '#35253ddc',ink,2.3);
      l([299,110,319,137,[333,142,336,154]],'#795264',2.5);
      l([372,184,396,206],cut,4);
      p([238,173,257,163,[285,157,286,173],[268,199,243,207],228,200],cut,ink,2);
    }
    const tetherX=lost?274:338, tetherY=lost?81:86;
    if(won) l([tetherX,tetherY,mx,my-28],ink,1.7);
    else {
      l([tetherX,tetherY,mx,38,mx,my-28],ink,1.5);
      l([mx,38,mx,13],wood,1.5);
      o(mx,38,3.1,3.1,'#7c3129',ink);
    }
    o(tetherX,tetherY,4.2,4.2,'#e23c30',ink,1.1);
    o(tetherX-1,tetherY-1,1.6,1.6,white);
    if(lost) {
      for(let i=0;i<7;i++) {
        const x=455+i*25;
        p([x-14,209,x,172+jitter(17),x+14,209],cut);
      }
      for(let j=0;j<3;j++) {
        const a=532,b=160-j*29,q=38-j*6;
        r(a-q*.46,b,q*.92,33,cut);
        p([a-q,b-7,[a-q*.5,b+1,a,b-20],[a+q*.6,b+1,a+q,b-7],
           [a+q*.7,b+9,a,b+7],[a-q*.8,b+9,a-q,b-7]],cut);
        for(let s=-1;s<=1;s++) r(a+s*7-1,b+11,3,8,gold);
      }
      l([532,98,532,71],cut,2);
      for(let a=0;a<4;a++) o(532,77+4*a,2.8,1.6,cut);
    }
    const radius=secret?29:34;
    glow(mx,my,91,87,'#fff596de');
    o(mx,my,radius,radius,'#fff7c2',edge,2.4);
    o(mx,my,radius-4,radius-4,null,'#efb453',1.4);
    for(let j=0;j<12;j++) {
      const a=PI*j/6;
      o(mx+(radius-7)*cos(a),my+(radius-7)*sin(a),1.2,1.2,'#df963c');
    }
    p([mx-9,my-18,[mx-16,my+5,mx+13,my+6],[mx+2,my+20,mx-13,my+10],
       [mx-26,my-7,mx-9,my-18]],'#ffd16f');
    sparkle(mx+9,my-10,7,gold);
    if(!lost) {
      // Ivory paper dragon, cut in layers over a blue-green silk backing.
      at(mx+radius-2,my,secret?.8:1);
      const blue='#25617a', rim='#563345';
      const body=[57,-10,[117,-100,210,-59,159,3],[132,40,187,67,214,10]];
      for(const [col,w] of [[rim,27],[gold,24],[blue,21],['#e1f5df',16]]) l(body,col,w);
      p([195,32,[222,17,202,-6,240,-23],[232,-10,244,-4,225,14],
         [239,8,247,10,253,3],[231,36,206,43,195,32]],'#338297',rim,1.8);
      l([198,31,[222,12,214,11,231,-12]],silk,3.4);
      for(const [a,b,rot] of [[90,-39,-.45],[112,-48,-.18],[136,-49,.13],
              [158,-42,.6],[171,-23,1.5],[162,1,2.1],[158,25,1.25],[176,40,.16],[197,34,-.54]]) {
        at(a,b,1,1,rot);
        p([-8,-10,-1,-18,7,-10],gold,rim,1.3);
        l([-3,-6,[4,0,-3,6]],'#4298a7',2.1); end();
      }
      p([85,-39,[93,-15,121,-22,134,-9],117,-9,128,1,109,-6,
         102,1,105,-10,[84,-10,79,-25]],white,rim,2);
      // Horns, mane and the open muzzle holding the paper edge.
      p([37,-28,[29,-47,32,-59,24,-67],40,-54,46,-67,47,-52,68,-63,
         51,-42,49,-23],gold,rim,2);
      p([43,-29,[64,-52,93,-45,102,-68],[109,-46,88,-36,88,-32],113,-33,
         [107,-12,82,-2,68,-3],85,7,59,5,[44,13,38,-2]],blue,rim,2);
      p([36,-33,54,-39,77,-42,60,-26,77,-30,61,-11,
         [59,9,41,14,26,12],3,9,-4,2,15,2,7,-1,-2,-2,
         [-8,-12,2,-19,17,-16],[21,-30,27,-31,36,-33]],'#fff5c8',rim,2.1);
      p([31,-23,[46,-31,56,-27,61,-34],50,-20,38,-18],blue,rim,1.2);
      o(34,-15,7.5,7.2,'#f8d964',rim,1.8); o(32,-15,3.8,5,ink);
      o(30,-17,1.7,1.7,white); o(6,-10,2.4,1.9,rim);
      p([44,-9,54,-12,51,-6,42,-5],'#e28558');
      l([9,-11,[-12,-25,-11,-41,1,-40],[11,-40,17,-49,7,-52]],rim,2);
      l([18,4,[40,29,7,42,35,49],[58,56,53,36,42,39]],rim,2.8);
      l([18,4,[40,29,7,42,35,49],[58,56,53,36,42,39]],gold,1.4);
      end();
    }
    for(const s of [-1,1]) {
      at(s===1?0:720,0,s,1);
      p([0,0,124,0,[124,53,61,100],[47,122,116,217],0,225],
         h(0,120,'#210f25','#811634','#d6492c','#8d1428','#42142c'),ink,2);
      for(let i=0;i<5;i++) l([18+i*22,0,[32+i*10,70,42+i*4,104],
         [31+i*9,158,13+i*23,223]],i%2?'#ff965243':'#3d183998',5);
      l([120,0,[112,62,58,100],[41,124,111,216]],gold,3.5);
      l([15,118,66,104],ink,9); l([15,118,66,104],gold,5);
      l([65,105,[86,125,63,149]],gold,2); l([63,148,66,176],gold,6);
      lamp(85,47,1.15);
      end();
    }
    r(0,0,720,15,'#321321'); r(0,14,720,3,gold);
    for(let i=0;i<20;i++) {
      const x=i*36;
      p([x,15,[x+18,41,x+36,15]],'#9b2931',gold,1.5);
      o(x+18,21,2,2,silk);
    }
    r(0,209,720,21,v(209,230,'#9e4932','#432033','#1a1026')); r(0,210,720,2,gold);
    if(secret) {
      // Cut-outs of two spectators asleep together in the front row.
      for(const s of [-1,1]) {
        at(437+s*20,176,s,1,-s*.34);
        p([-25,54,-24,26,[-19,10,-6,11],[30,6,34,31],32,59],ink,dark,2);
        o(0,0,20,22,ink,dark,2); o(8,-15,11,10,ink);
        if(s<0) {
          p([-16,-15,-24,-37,-10,-29,0,-44,11,-30,21,-38,17,-14],ink,dark,1.8);
          l([-16,-18,[1,-12,17,-18]],gold,2.4);
          o(0,-28,3,4,gold);
        } else {
          p([-8,-14,-14,-35,-6,-30,-4,-47,2,-28,9,-31,4,-13],ink);
          p([9,-14,17,-36,18,-26,28,-32,20,-10],ink);
          p([7,-9,[39,0,24,24,44,33],[10,39,10,11,7,-9]],ink);
          o(14,-11,4,4,'#71cdd3',gold,1.2);
        }
        l([-12,1,[-7,5,-3,1]],'#eab778',1.4);
        l([-15,16,[-6,22,15,18]],s<0?gold:'#95ded7',2);
        end();
      }
      p([349,230,352,213,[394,204,436,215],[482,204,526,215],530,230],
         '#74212d',ink,2.5);
      l([354,215,[391,208,435,218],[484,208,524,216]],gold,1.8);
    }
    dust(114,38,500,161,32,'#fff3b389');
  }

  function testimony() {
    sky(456,72,134);
    // Whitewashed courtyard and the upswept eaves of the neighbours' hall.
    r(306,130,414,70,v(130,182,'#90704c','#c39153'));
    function pavilion(x,y,k) {
      at(x,y,k);
      r(-92,-30,184,66,v(-30,36,'#855b4c','#dfb780'));
      for(let i=-3;i<=3;i++) {
        r(i*26-9,-20,18,31,'#694048');
        r(i*26-7,-19,14,28,i%2?'#ffc166':'#a16c58');
        for(let j=0;j<3;j++) r(i*26-7,-14+8*j,14,1.7,wood);
        r(i*26-2,-20,1.5,31,wood);
      }
      p([-109,-38,[-71,-30,-52,-59],56,-59,[73,-32,109,-38],
         [86,-20,0,-25],[-86,-20,-109,-38]],v(-59,-23,'#485572','#222f4d'),ink,1.4);
      l([-109,-38,[-71,-30,-52,-59],56,-59,[73,-32,109,-38]],'#edb470',2);
      for(let j=-8;j<=8;j++) l([6*j,-56,11*j,-28-Math.abs(j)*.44],'#b3b0af53',1.1);
      for(const a of [-85,85]) r(a,-24,7,57,wood);
      end();
    }
    pavilion(602,117,.95); pavilion(385,135,.7);
    r(340,139,380,38,v(138,177,'#9c7660','#edc085'));
    r(340,135,380,6,'#3f3a4e');
    for(let x=339;x<720;x+=7) r(x,135,3,4,'#657088');
    for(let j=0;j<50;j++) {
      const x=342+rand(391),b=159+rand(13);
      o(x,b,5+rand(12),7+rand(7),pick(['#40514c','#66714d','#8f904f','#b28443']));
    }
    // Broad boughs and sunlit plum blossom clusters in the door opening.
    const bark='#442436';
    p([679,176,[671,129,675,93,659,75],[630,48,609,55,569,37],
       [596,37,619,39,637,43],[618,23,615,12,609,0],626,0,
       [636,35,658,44,670,47],696,2,714,0,[687,48,692,74,711,108],
       719,173],bark);
    l([688,162,[687,94,671,81,669,63],[648,39,643,47,632,38]],'#a45539',4);
    l([677,94,[654,69,608,81,571,60], [546,55,521,65,495,49]],bark,6);
    l([599,74,[553,91,538,68,498,92]],bark,3);
    l([526,78,502,74,480,62],bark,2);
    l([632,41,[580,51,570,14,520,27],491,14],bark,4.5);
    for(let i=0;i<87;i++) {
      let x=471+rand(255), y=i<54?20+rand(53):rand(25);
      if(y>53&&x>550) y+=rand(25);
      const size=5+rand(14);
      o(x,y,size,size*.59,pick(['#df696591','#ec88827c','#e879619a','#f8b18b98']));
      for(let j=0;j<9;j++) {
        const a=x+jitter(size),b=y+jitter(size*.56);
        o(a,b,1+rand(3.4),1+rand(1.9),pick(['#ffb583','#ffdbad','#ec6d61','#ef9380']));
        if(j%3===0) o(a+.6,b-.8,1,1,'#ffe6ac');
      }
    }
    for(let j=0;j<31;j++) {
      at(370+rand(340),18+rand(155),1,1,jitter(1.1));
      o(0,0,1+rand(2.8),1.2,'#ffd6b6'); end();
    }
    glow(446,95,166,119,lost?'#e3ccdb6e':'#ffe991aa');
    boards(167,.006);
    p([355,158,635,158,492,230,194,230],v(161,232,'#ffc575b8','#ec975023'));
    // A workshop in shade, with wood planes, a handsaw and rolled rubbings.
    r(0,0,226,231,h(0,210,'#181528','#4b2630','#24182a'));
    for(let j=0;j<10;j++) {
      r(j*23,0,2,208,'#0d0f1c94'); r(j*23+2,0,1,208,'#ec87402e');
    }
    for(const y of [44,112,179]) {
      r(0,y,210,12,ink); r(0,y,210,2,'#9c5432');
    }
    for(let a=35;a<182;a+=17) {
      const y=16+rand(17);
      r(a,y,15,44-y,h(a,a+15,'#634443','#c49763','#72514a'));
      o(a+7,y,7.5,2.5,'#d4ac7c'); o(a+7,y,4,1.5,'#4c2d30');
      r(a,y+9,15,3,'#9b3029');
    }
    for(let i=0;i<6;i++) {
      const a=26+i*23;
      at(a,105,1,1,(i-3)*.09);
      r(-2,-40,5,39,wood); r(-4,-41,9,18,brass(5));
      p([-3,-25,3,-25,4,-2,-4,-2],v(-25,-2,'#394359','#a7a9ae'),ink);
      end();
    }
    at(118,164,1,1,-.14);
    r(-55,-14,99,21,wood); r(-55,-14,97,3,'#bd7344');
    p([-9,-15,0,-38,21,-38,13,-14],'#b69768',ink,2);
    l([-35,-17,-26,-31,-11,-31],lip,6); end();
    lamp(52,77,1.64);
    r(337,0,383,15,wood); r(337,14,383,4,'#2e1b28');
    r(337,10,383,2,'#a15a30');
    for(let x=366;x<719;x+=42) p([x,14,x+17,14,x+9,23,x,23],wood,ink,1.2);
    // Iron-bound post. One set of notches climbs; another retreats by inches.
    r(188,0,34,228,h(188,222,'#281728','#803c2c','#3f232a'));
    r(220,0,109,230,h(220,329,'#6a322b','#aa5631','#85422a','#ce793d','#854327'));
    r(329,0,29,223,h(329,358,'#6f3226','#bf6935','#ffce6f'));
    for(let j=0;j<86;j++) {
      const a=209+rand(143),b=rand(178)-18;
      l([a,b,[a+jitter(10),b+rand(24),a+jitter(4),b+37,a+jitter(5),b+48+rand(82)]],
        j%3?'#3b1a2772':'#ffc4635a',.57+rand(1.07));
    }
    for(let j=0;j<3;j++) o(304,135,5+j*3,10+j*4,null,'#4d242981',1.2);
    l([221,0,221,219],'#d5844e',3); l([330,0,330,208],'#ffd984',2.2);
    for(const b of [3,192]) {
      p([196,b+1,327,b+1,355,b-4,355,b+14,328,b+20,196,b+19],
         v(b,b+20,'#6d5550','#302434','#583630'),ink,2);
      l([198,b+2,329,b+2,352,b-3],gold,1.3);
      for(const a of [213,239,312,342]) {
        o(a,b+10,4.5,4.5,'#bb7341',ink);
        o(a-1,b+8,1.5,1.5,silk);
      }
    }
    const heights=[171,160,143,132,122,110,91,81,67,59,38];
    function marks(x,y,s,engraved) {
      at(x,y,s);
      for(let j=0;j<heights.length;j++) {
        const b=heights[j],a=2+sin(j*3),len=21+(j%3)*6;
        l([a,b,a+len,b-2+j%4],engraved?'#471d22':'#312638',engraved?3.4:4.5);
        if(engraved) l([a+1,b+1.8,a+len,b-.3+j%4],silk,1.4);
        o(a+len+4,b,1.3,1.6,engraved?'#ffb758':ink);
      }
      for(let j=0;j<6;j++) {
        const b=40+j*7.6, a=44+j*1.7;
        l([a,b,a+22,b+1],engraved?'#64172b':wood,3.5);
        if(engraved) l([a+1,b+2,a+21,b+3],'#ffac6a',1.3);
      }
      end();
    }
    marks(234,1,1,true);
    // The family tied a crimson cord to the highest mark.
    o(267,38,4,4,gold,ink); l([267,39,[279,33,285,52,267,42],
       [260,32,246,47,263,43],[281,56,268,74,280,83]],'#951b26',4);
    l([266,43,[265,61,283,63,278,86]],'#ec5b39',1.6);
    p([274,81,282,81,286,102,279,98,275,102],'#a81822',wood,.9);
    r(274,82,8,4,gold);
    if(!lost) p([358,21,517,21,370,209,200,223],h(229,480,'#fff19100','#ffdb7352','#fff38100'));
    for(let j=0;j<86;j++) {
      const a=144+rand(276),b=212+rand(18);
      at(a,b,1,1,jitter(1)); r(0,0,1+rand(4),1+rand(1.4),j%3?'#d3904e':'#ffc977'); end();
    }
    if(lost) {
      // Empty embroidered slippers left under the beam for a new measurement.
      for(let j=0;j<2;j++) {
        at(458+67*j,188+j*14,.93,.93,-.19);
        o(0,12,57,10,'#21132588');
        p([-46,-15,[-27,-9,4,-12,22,-10],[42,-20,57,-7,54,5],
           [32,18,-30,18,-50,7]],v(-18,16,'#701632','#c32834','#601127'),ink,2.7);
        p([-40,-13,[-21,-25,12,-25,26,-11],[14,1,-27,2,-40,-13]],'#381624',gold,2.1);
        l([-50,5,[-28,15,28,17,53,2]],silk,2.2);
        for(let q=0;q<6;q++) {
          at(33,-6,1,1,PI*q/3); o(0,-5,2,4,gold); end();
        }
        o(33,-6,2.4,2.4,white); end();
      }
      at(601,199,1,1,-.2);
      r(-13,-6,131,11,'#d69a54');
      for(let j=0;j<19;j++) r(-11+7*j,-5,1,j%4?4:8,wood);
      end();
    } else {
      at(476,179,.82,.82,-.24);
      r(-114,-39,234,99,'#170e21a1');
      p([-120,-47,109,-47,120,46,-113,46],v(-47,46,'#d6914a','#fff2bf','#d8a15d'),wood,2);
      for(const a of [-118,111]) {
        r(a-6,-53,12,104,h(a-6,a+6,'#985635','#fff3c1','#cf8844'));
        o(a,51,6,3,wood,ink); o(a,-53,6,3,silk,wood);
      }
      r(-100,-38,195,77,'#8f624544');
      if(!secret) {
        at(-119,40,1,1,-PI/2); marks(0,2,1.08,false); end();
        for(let j=0;j<140;j++) r(-96+rand(183),-37+rand(73),rand(5),rand(1.5),'#5b313649');
      } else {
        for(const s of [-1,1]) {
          at(s*22,-6,s,1,s*.17);
          o(0,3,13,13,'#853434ab'); o(2,14,7,4,'#85343480');
          for(let i=0;i<5;i++) o(-10+5.3*i,-16+i*1.4,3.8-.42*i,4.7-i*.45,'#982f30c7');
          end();
        }
        p([56,19,51,-4,61,5,70,-11,76,5,88,-5,84,19],'#a13328');
        l([56,14,84,14],silk,1.3);
      }
      end();
      // Lacquered correction brush, put down beside its inkstone.
      o(641,191,50,19,ink,dark,2); o(641,186,50,19,'#554050',ink,1.7);
      o(642,183,38,13,'#711727',dark,1.4); o(653,189,20,1.5,'#e65540');
      at(597,187,1,1,-.41);
      r(0,-4,115,8,v(-4,4,'#fa7551','#a71429','#59112b'));
      r(0,-5,21,10,gold); r(3,-5,2,10,wood); r(16,-5,2,10,wood);
      p([0,-5,[-15,-8,-23,2,-33,1],[-22,6,-9,8,0,5]],'#f0d39a',wood,1);
      p([-19,-2,-34,1,-19,5],'#ad2028'); end();
      if(secret) {
        at(584,207);
        r(-15,-12,30,22,brass(15)); r(-16,7,32,4,'#a31923');
        o(0,-17,11,10,brass(11),wood,1.7); o(-3,-20,3,3,white); end();
      }
    }
    dust(116,44,398,176,66,'#fff1b598');
  }

  function spiceStreet() {
    sky(326,88,121);
    // Slate paving recedes toward the harbour, wet after the last shower.
    r(0,115,720,116,v(115,230,'#eaaf80','#747892','#494365','#1d2646'));
    const vanish=331;
    for(let j=0;j<11;j++) {
      const top=116+1.07*j*j, bot=116+1.07*(j+1)*(j+1);
      const w=5+top*.66-75;
      for(let n=-9;n<9;n++) {
        const d=n+.5*(j%2),a=vanish+w*d,b=vanish+(bot*.66-70)*d;
        const c=vanish+(bot*.66-70)*(d+1);
        p([a,top,a+w,top,c,bot,b,bot],pick(['#10163b41','#b8b2d02b','#29365455','#8687ae2c']),
           '#11193892',.6+.09*j);
        l([a+.8,top+1,a+w,top+1],'#d8d8ec66',.75);
      }
    }
    glow(vanish,132,49,145,lost?'#ffbd737e':'#ffcc74dc');
    function wet(x,y,w,len,c) {
      for(let j=0;j<len;j+=.9+rand(2.2)) {
        const a=x+jitter(w*.4),d=1+rand(w)*(1-.7*j/len);
        r(a-d*.5,y+j,d,.4+rand(1.4),pick(c));
      }
    }
    const amber=['#ffda8585','#ffa63d91','#ff80484a','#ffe599c9'];
    for(let j=0;j<30;j++) wet(158+rand(350),122+rand(84),14,15,['#bdc4e45e','#dde8f347','#ffd4af55']);
    wet(vanish,117,24,115,amber);
    for(const s of [-1,1]) {
      at(vanish,116,s,1);
      // Timber shopfronts, glazed eaves and silk awnings.
      for(let j=0;j<6;j++) {
        const a=[29,45,69,105,163,249][j], k=[.3,.45,.69,1.06,1.57,2.48][j];
        at(a,.244*a,k);
        const cloth=pick(['#a93432','#5c3069','#225669','#a74232','#7d3359']);
        p([0,0,0,-84,74,-135,74,18],h(0,71,'#1a1729','#674338','#29162c'),ink,2);
        for(const v of [0,21,42,63]) {
          const b=.244*v;
          p([v+2,-43-.29*v,v+20,-49-.29*v,v+20,b+1,v+2,b-4],
             v%3?'#c96c3c':'#633441',ink,1.8);
          for(let i=0;i<4;i++) r(v+4+i*4,-41-.29*v,1.7,39+.5*v,wood);
          for(let i=0;i<3;i++) l([v,-9-i*12,v+22,-10-i*12],wood,1.8);
        }
        for(let v=0;v<74;v+=7) {
          p([v-12,-72-.6*v,v+3,-94-.71*v,v+10,-99-.71*v,v-5,-76.2-.6*v],
             v%2?'#315174':'#202e51',ink,.9);
          l([v-12,-72-.6*v,v+3,-94-.71*v],'#7896b4',.8);
        }
        l([-16,-74,[5,-70,72,-124]],ink,4.5);
        l([-16,-74,[5,-70,72,-124]],'#d2a570',1.4);
        p([-5,-47,9,-59,72,-87,58,-64,57,-57,-6,-40],cloth,ink,1.6);
        l([-5,-43,59,-60],gold,1.05);
        for(let v=0;v<50;v+=11) l([v-3,-46-v*.3,v+8,-57-v*.39],'#fbd88d69',1.25);
        r(0,-68,4,70,wood); r(0,-68,.8,68,'#eaa55b');
        l([-14,-64,8,-68],wood,3);
        lamp(-9,-49,.65,j%2?'#fb8138':'#be2836');
        p([9,-38,24,-42,24,-12,15,-15,8,-11],cloth,ink,1);
        l([10,-36,22,-39,22,-17,16,-19,10,-15],'#eac275',.7);
        p([16,-31,20,-27,16,-23,12,-27],gold);
        p([-4,-4,74,13,74,21,-7,1],'#303752',ink,1);
        end();
        wet(a-10*k,.244*a+5,12*k,65*k,amber);
      }
      end();
    }
    l([113,3,[327,106,593,1]],ink,1.6);
    for(let j=0;j<9;j++) {
      const k=j*.086+.15;
      const x=113*(1-k)**2+654*k*(1-k)+593*k*k;
      const y=3*(1-k)**2+212*k*(1-k)+k*k;
      lamp(x,y+10,.46,j%3?'#e24526':'#ab3164');
    }
    if(lost) {
      r(0,0,720,230,'#28306842');
      for(let j=0;j<193;j++) {
        const a=rand(720),b=rand(225),d=rand(12)+3;
        l([a,b,a-d*.24,b+d],'#e7ecff60',.6);
      }
    } else glow(334,106,86,83,'#ffef9982');
    for(let j=0;j<15;j++) {
      const a=210+rand(239),b=142+rand(84);
      o(a,b,3+rand(7),1+rand(1.6),null,'#f6d7b66e',1);
    }
    // Opposite counters leave the shining middle of the lane unobstructed.
    p([0,151,205,151,307,230,0,230],v(151,230,'#905131','#381f2a'),ink,2.6);
    p([720,139,498,151,398,230,720,230],v(142,230,'#a86038','#402135'),ink,2.6);
    for(let i=0;i<12;i++) {
      const y=153+i*7;
      l([0,y,198+i*8,y+jitter(3)],'#ebad5252',.95);
      l([504-i*8,y,720,y-7],'#e6ad6b48',.95);
    }
    // Cinnamon curls, star anise and peppercorns.
    function cinnamon(x,y,k,angle) {
      at(x,y,k,k,angle);
      o(0,6,38,6,'#180f2363');
      r(-31,-6,65,13,v(-6,7,'#793222','#f7a254','#a4411b','#522029'));
      l([-28,0,[3,-2,20,3,32,0]],'#6a291e',1.4);
      l([-30,-4,33,-5],'#ffb85e',1.2);
      o(-31,.5,4.6,6.6,'#f0a35b',wood,1.2);
      l([-31,-4,[-37,-4,-34,8,-30,4],[-26,0,-31,-3,-31,1]],wood,1.8);
      end();
    }
    function anise(x,y,k) {
      at(x,y,k);
      for(let j=0;j<8;j++) {
        g.rotate(PI*.25);
        p([0,-2,[-7,-6,0,-15],[6,-6,0,-2]],'#b35724',wood,1.4);
        o(0,-7,1.4,3,'#492029'); o(0,-8,.7,1.3,gold);
      }
      o(0,0,2,2,gold); end();
    }
    function pepper(x,y,k) {
      o(x,y,k,k,'#372031',dark,.6); o(x-k*.23,y-k*.38,k*.45,k*.32,'#ad7650');
    }
    function steam(x,y,k) {
      at(x,y,k);
      for(let j=0;j<3;j++) {
        const a=j*12-13;
        l([a,0,[a+19,-15,a-29,-25,a,-47],[a+14,-57,a-2,-65,a+6,-76]],
          v(-70,0,'#f4f0e100','#fff6da66','#ffedcba6'),1.2+j*1.2);
      }
      end();
    }
    // The tin mug is directly under a drip from the awning.
    at(141,144);
    o(0,50,60,12,'#1d102173');
    o(-39,22,24,20,null,ink,11); o(-39,22,24,20,null,'#847c8b',7);
    p([-43,0,-36,47,[-27,59,26,59,36,47],43,0],
       h(-43,43,'#40314c','#9d8193','#eee0b6','#8496a2','#433958','#936171'),ink,2.4);
    l([-37,45,[-8,55,32,46]],'#f6d797',1.5);
    l([-33,7,-27,42],'#ffe4ae',2);
    o(0,0,44,12,'#e7cb99',ink,2.3);
    o(0,0,39,8.8,lost?'#9a4a1d':'#322b43',wood,1.5);
    o(5,1,27,5,null,lost?'#ffc861':'#7f9bb9',1.5);
    if(lost) steam(0,1,1);
    else {
      p([5,-34,[5,-23,17,-16,6,-12],[-4,-13,2,-24,5,-34]],'#8de6ff','#304968',1.2);
      o(4,-18,1.7,2.4,white); o(5,1,12,3,null,'#c3f6ff',1.2);
      l([-4,-4,[-3,-1,5,0,10,-4]],'#bceff4',1.5);
      sparkle(13,0,4); sparkle(-32,-3,3);
    }
    end();
    cinnamon(58,175,1.1,.13); cinnamon(50,191,1.16,.1); cinnamon(63,204,1.07,.23);
    anise(105,206,1.11); anise(135,215,.8);
    for(let i=0;i<14;i++) pepper(156+rand(87),191+rand(33),1.4+rand(2.4));
    // A bronze mortar, its pestle and crushed pepper.
    at(658,134);
    o(1,46,54,11,'#1c142975');
    p([-37,44,-34,34,33,34,40,45,[0,56,-37,44]],brass(40),ink,2.2);
    p([-47,0,[-44,58,45,57,47,0]],h(-47,47,'#53323d','#be7141','#fdc563','#815039','#332139'),ink,2.4);
    l([-40,16,[-19,41,25,38,42,15]],wood,3);
    l([-41,15,[-21,37,25,36,42,14]],silk,1.4);
    o(0,0,50,13,gold,ink,2); o(0,0,45,9,'#4b2727',wood);
    at(1,-4,1,1,.57);
    p([-11,6,-7,-52,[-16,-67,0,-70],[16,-67,7,-52],11,7],
       h(-11,11,'#401f2a','#cc7b42','#f9be67','#61332b'),ink,1.8);
    l([-7,-53,7,-53],wood,3); l([-7,-55,7,-55],silk,1.2);
    end();
    for(let i=0;i<56;i++) {
      const a=jitter(38); pepper(a,-rand(12)*(1-Math.abs(a)/48),2+rand(2.4));
    }
    end();
    if(won) {
      p([490,166,594,166,620,210,441,210],v(166,210,'#a58a75','#4c445c'),ink,2);
      for(let j=0;j<11;j++) {
        const a=496+j*9;
        p([a,170,a+5,170,464+j*14,204,456+j*14,204],dark,'#cbac81',.7);
      }
      cinnamon(497,191,.93,-.22); cinnamon(563,192,.81,.35);
      for(let j=0;j<14;j++) o(531+jitter(10),187+jitter(7),1.5,1,'#eb8a45');
      steam(539,182,.88); anise(641,195,1.03); anise(671,212,.81);
    } else if(lost) {
      for(let i=0;i<2;i++) {
        at(505+70*i,177+15*i,1,1,i?.14:-.14);
        p([-40,-21,38,-22,44,24,-33,29],v(-20,26,'#f7ca88','#ca8a55'),wood,2);
        p([-40,-21,38,-22,0,6],mist,lip,1.5);
        l([-34,7,40,4],wood,2.1); l([1,-19,6,25],wood,2.1);
        l([2,4,[-25,-20,-26,19,2,4],[23,-17,24,12,2,4]],'#b1332f',3.2);
        o(1,5,4,4,wood); end();
      }
      for(const [a,b] of [[625,205],[646,199],[617,218]]) {
        p([a,b,a+12,b+2,a+13,b-9,a,b-12],'#ecd395',wood,1.1);
        p([a,b-12,a+6,b-16,a+18,b-12,a+13,b-9],white,wood,.9);
        p([a+12,b+2,a+18,b-2,a+18,b-12,a+13,b-9],'#c5976c',wood,.9);
      }
    } else {
      // A folded handkerchief with a violet cat embroidered on the corner.
      p([463,190,560,131,649,209,571,230,451,219],
        grad(487,149,603,228,'#bc92bd','#fff4dc','#bc99bc','#f6d8dc'),ink,2);
      p([463,190,560,131,597,200,514,191,495,208],mist,'#9a749c',1.3);
      l([473,189,558,138,591,195,510,186,495,203,473,189],'#895482',2);
      l([458,214,566,223,639,206],'#8e467a',2);
      p([521,162,532,168,544,166,554,158,553,177,[539,191,524,179]],
         '#834579',wood,1);
      l([528,173,[530,176,533,173],535,174,537,176,540,173],silk,1.3);
      o(546,171,1.8,1.8,silk);
      for(let j=0;j<23;j++) pepper(642+rand(71),171+rand(49),1.7+rand(2.8));
      dust(608,70,89,60,20,'#e4a264e3');
    }
  }

  g.save();
  g.beginPath(); g.rect(0,0,720,230); g.clip();
  g.lineCap=g.lineJoin='round';
  if(hero===1) theater();
  else if(hero===2) testimony();
  else if(hero===3) spiceStreet();
  else grinder();
  if(lost) r(0,0,720,230,'#25356827');
  if(secret) r(0,0,720,230,v(0,230,'#e2456921','#ff6d1400','#89234626'));
  for(let j=0;j<1450;j++) {
    const x=rand(720),y=rand(230);
    r(x,y,rand(1.9)+.4,rand(.65)+.4,j%2?'#fff5bd21':'#130d321c');
  }
  r(0,0,720,230,h(0,720,'#0e0b285d','#27122900','#21163500','#120b294a'));
  r(0,184,720,46,v(184,230,'#1c102000','#0d0b243d'));
  g.restore();
}
