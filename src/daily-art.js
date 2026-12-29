// A daily broadsheet. The three carved plates use a private, fixed seed.
// A single two-density impression is retained while the menu is open.
const paintGazette=(()=>{
  const pi=Math.PI,ink='#162c33',tide='#376978',jade='#244c53',red='#aa3822'
  const gold='#dc9132',honey='#f8c765',vellum='#eed39a',white='#fff1c6',umber='#653821'
  const livery=[['#17498c','#49a9e1'],['#718396','#fcf7dc'],['#9c321e','#e86931'],['#602c75','#be80d6']]
  let last
  function brush(g){
    function path(a){
      g.beginPath();g.moveTo(a[0],a[1])
      for(let i=2;i<a.length;i+=2)g.lineTo(a[i],a[i+1])
    }
    function poly(a,fill,edge,w=1){
      path(a);g.closePath();g.fillStyle=fill;g.fill()
      if(edge){g.strokeStyle=edge;g.lineWidth=w;g.stroke()}
    }
    function line(a,col,w=1){
      path(a);g.strokeStyle=col;g.lineWidth=w;g.stroke()
    }
    function dot(x,y,r,col,b=r){
      g.fillStyle=col;g.beginPath();g.ellipse(x,y,r,b,0,0,pi*2);g.fill()
    }
    function rect(x,y,w,h,col){
      g.fillStyle=col;g.fillRect(x,y,w,h)
    }
    function wash(y,Y,...colors){
      const ramp=g.createLinearGradient(0,y,0,Y)
      colors.forEach((col,i)=>ramp.addColorStop(i/(colors.length-1),col))
      return ramp
    }
    function cuts(a,col,pitch=3,tilt=-.65,w=.63){
      let x=560,X=0,y=145,Y=0
      for(let j=0;j<a.length;j+=2){
        x=Math.min(x,a[j]);X=Math.max(X,a[j]);y=Math.min(y,a[j+1]);Y=Math.max(Y,a[j+1])
      }
      const skew=(Y-y)*tilt
      g.save();path(a);g.closePath();g.clip();g.beginPath()
      for(let k=x-Math.max(0,skew);k<=X-Math.min(0,skew);k+=pitch){
        g.moveTo(k,y);g.lineTo(k+skew,Y)
      }
      g.lineWidth=w;g.strokeStyle=col;g.stroke();g.restore()
    }
    function star(x,y,r,col){
      poly([x-r,y,x-.22*r,y-.21*r,x,y-r*1.3,x+.21*r,y-.21*r,
        x+r,y,x+.2*r,y+.21*r,x,y+r*1.3,x-.21*r,y+.21*r],col)
    }
    return {poly,line,dot,rect,wash,cuts,star}
  }
  function crest(g,x,y,k,hero){
    const {poly,line,dot,star}=brush(g)
    const [dark,bright]=livery[hero]
    g.save();g.translate(x,y);g.scale(k,k)
    if(hero===0){
      poly([-2,7,-3,1,-8,-1,-11,-7,-5,-6,0,-3,5,-6,11,-7,8,-1,3,1,2,7],
        bright,white,1.1)
      line([-8,-4,-2,-1,0,2,2,-1,8,-4],dark,1.2)
      line([-10,5,-7,3,-2,6,3,5,7,3,10,4],white,1.7)
      line([-7,7,-2,8,4,7,8,5],bright,1.2)
    }else if(hero===1){
      poly([-7,7,-3,4,1,3,3,0,-3,2,-9,1,-7,-3,-4,-4,-2,-8,1,-6,7,-10,5,-5,10,-5,6,-2,10,0,7,1,9,4,4,4,1,7],
        white,ink,.86)
      line([-5,-1,-2,-2,1,-2],dark,1.45)
      dot(-5.8,-.1,.78,ink)
      line([-2,3,-7,5,-10,4],white,.94)
      line([2,-4,5,-3,6,0,4,3],dark,.74)
    }else if(hero===2){
      star(0,-4,4.3,honey)
      poly([-10,-2,-5,-1,0,2,5,-1,10,-2,10,5,5,5.4,0,8,-5,5,-10,5],bright,white,1.3)
      line([-8,.1,-4,1,0,3.8,4,1,8,.1],white,1)
      line([-8,2,-4,3,0,5.6,4,3,8,2],dark,.8)
      line([0,2,0,7],honey,1.3)
    }else{
      poly([-9,-8,-3,-4,3,-4,9,-8,9,2,5,6,0,8,-5,6,-9,2],bright,white,1.1)
      poly([-8,-5,-4,-2,-7,-2],dark)
      poly([8,-5,4,-2,7,-2],dark)
      line([-6,.2,-3,1.3],ink,1.7)
      line([6,.2,3,1.3],ink,1.7)
      line([-1.3,3,0,4,1.3,3],dark,1.23)
      star(0,-3,2.82,white)
    }
    g.restore()
  }
  function impression(g,task,hero,stars){
    const {poly,line,dot,rect,wash,cuts,star}=brush(g)
    let seed=14231+task*8191
    const rand=()=>((seed=seed*16807%2147483647)/2147483647)
    const [dark,bright]=livery[hero]
    const flags=[],lights=[]
    function pennant(x,y,w=28){
      line([x,y-2,x,y+27],ink,2.3);line([x+.45,y,x+.45,y+26],honey,.65)
      dot(x,y-1,1.95,ink);dot(x+.15,y-1.23,1.21,honey)
      flags.push([x,y,w])
    }
    function pine(x,y,h,color){
      const p=[x,y-h]
      for(let s of [1,-1]){
        for(let j=0;j<4;j++){
          const r=s===1?j:3-j
          const k=h*(.09+.044*r),b=y-h*(.68-.19*r)
          if(s===1)p.push(x+k,b,x+k*.45,b-.35)
          else p.push(x-k*.45,b-.35,x-k,b)
        }
        if(s===1)p.push(x+h*.04,y,x-h*.04,y)
      }
      poly(p,color)
    }
    function vista(cx){
      const cy=task===2?57:62
      rect(4,3,381,142,wash(0,77,'#79a29a','#f0d5a3','#ffefbb'))
      for(let i=0;i<53;i++){
        const a=pi+(i+.12)*pi/53,d=(i%3===0?.036:.021)
        poly([cx,cy,cx+Math.cos(a)*350,cy+Math.sin(a)*350,cx+Math.cos(a+d)*350,cy+Math.sin(a+d)*350],
          i%2?'#fff1bd8c':'#f4d59baf')
      }
      const r=task===2?43:31
      dot(cx,cy,r+2,white);dot(cx,cy,r,task===2?'#e8a13a':'#de622f')
      for(let i=0;i<26;i++){
        const v=rand()*r*1.6-r*.65,w=Math.sqrt(Math.max(0,r*r-v*v)),d=rand()*w
        line([cx-w+d,cy+v,cx-w+d+w*.53,cy+v],i%2?'#fcc56473':'#ac351d5a',.48+rand()*.92)
      }
      for(let [x,y,w] of [[-10,26,104],[39,44,61],[264,31,88],[321,18,78],[163,24,46]]){
        poly([x,y,x+w*.17,y-2,x+w*.3,y-2,x+w*.39,y-5,x+w*.48,y-5,x+w*.53,y-2,x+w*.75,y-2,x+w,y],
          '#fff1c4b9')
        line([x+w*.1,y+1,x+w*.8,y+1],'#987958aa',.75)
        line([x+w*.35,y+3.1,x+w*.9,y+3.1],white,.96)
      }
      for(let i=0;i<3;i++){
        const peaks=[0,101]
        for(let x=-5;x<408;x+=7){
          const y=66+i*9-Math.min(26,Math.abs(x-cx)*.138)-9*Math.cos(.056*x+i*4)-rand()*7
          peaks.push(x,y)
        }
        peaks.push(400,100)
        poly(peaks,['#779385','#426d6a','#264e53'][i])
        cuts(peaks,i===2?'#8ca78c':'#d8dca4',2.3+i*.23,i%2?-.85:.86,.55)
        line(peaks,i===0?'#fff4b5':'#1b464a',1.12)
      }
      for(let x=2;x<388;x+=3+rand()*3){
        const y=85+Math.cos(x*.04)*4
        pine(x,y,6+Math.min(19,Math.abs(x-cx)*.11)*(.32+.75*rand()),x%2>1?jade:ink)
      }
      for(let y of [64,66,68.5,74]){
        const x=rand()*146
        line([x,y,x+20+rand()*95,y],'#ffe9a39a',.73)
      }
    }
    function lamp(x,y,k=1){
      g.save();g.translate(x,y);g.scale(k,k)
      line([0,-8,0,11],ink,1.6)
      dot(0,0,5.1,ink,6.6);dot(0,0,4.2,red,5.6)
      dot(0,0,3,gold,5.5);dot(.5,-.4,1.7,white,5.1)
      rect(-3.6,-6.5,7.2,1.6,ink);rect(-3.6,4.3,7.2,1.7,ink)
      line([0,7,0,10],red,1.82)
      g.restore();lights.push([x,y,3.65*k])
    }
    function ferry(){
      vista(91)
      rect(0,81,388,68,wash(83,139,'#8da48a','#2b6875','#163348'))
      for(let i=0;i<21;i++){
        const p=[]
        for(let x=-5;x<=390;x+=3)p.push(x,82+i*3+Math.sin(x*.16+i*2)*(1+i*.055))
        line(p,i%3===0?'#dfd9a979':i%3===1?'#0f3b4c9c':'#b6ddc195',.7+i*.046)
      }
      // Foreshortened lantern quay, awaiting the boat.
      for(let x of [276,309,348,379]){
        rect(x-4,92,8,33,ink);rect(x,93,2.3,26,'#986339')
        line([x-4,117,x+4,117],honey,1.1)
      }
      poly([269,101,321,83,385,83,385,110,270,110],ink)
      poly([270,100,321,83,385,83,385,101],gold,ink,1.62)
      for(let j=0;j<11;j++)line([272+j*11,100,323+j*7,83],umber,1.2)
      for(let j=0;j<5;j++)line([274,102+j*1.43,387,102+j*1.43],j%2?umber:'#ca9348',.65)
      for(let x of [285,317,360]){
        rect(x-3,79,6,21,ink);line([x+1,81,x+1,98],brassTone,1.1)
        for(let y of [83,85,87])line([x-3,y,x+3,y],vellum,.86)
      }
      line([286,84,298,89,307,90,317,84,334,89,350,88,360,84],ink,2)
      line([326,97,326,35,357,35],ink,6.2)
      line([327.4,97,327.4,34,352,34],gold,1.15)
      line([326,56,343,36],ink,3.5)
      pennant(326,17,31)
      line([352,35,352,42],ink,1.75);lamp(352,53,1.65)
      for(let x of [331,354,343]){
        const y=x===343?70:80
        rect(x,y,20,17,ink);rect(x+1.5,y+1,17,14,honey)
        cuts([x+1,y+1,x+18,y+1,x+18,y+15,x+1,y+15],umber,2,.15,.47)
        for(let p of [[x+2,y+2,x+17,y+14],[x+2,y+14,x+17,y+2]])line(p,umber,2)
        line([x+10,y,x+10,y+15],ink,1.4)
      }
      // The carved sail is crossed by bamboo battens and a scarlet sun disk.
      line([71,87,155,16,232,52,267,82],ink,1.35)
      line([88,87,155,16,215,92],ink,.86)
      line([155,15,155,103],ink,4.45);line([156,16,156,89],honey,1.17)
      const sail=[112,76,114,62,119,47,128,34,147,22,179,32,194,43,205,59,213,76,183,71,146,71]
      poly(sail,vellum,ink,2.5)
      cuts(sail,'#9e6439ad',2.3,-.13,.69)
      poly([112,76,114,62,119,47,128,34,147,22,142,27,135,40,130,51,126,65,126,74],red,ink,1.14)
      dot(162,52,15,red)
      star(162,52,9.2,honey)
      for(let p of [[126,34,146,26,181,33],[119,46,148,38,194,44],[114,60,157,52,205,60],[113,75,147,70,183,70,212,75]]){
        line(p,ink,2.7);line(p,honey,1.05)
      }
      pennant(155,13,34)
      const hull=[58,78,86,87,130,90,195,88,224,84,251,72,262,68,254,88,240,104,218,111,103,111,78,104]
      poly(hull,ink,ink,2)
      poly([68,84,105,92,199,90,246,81,231,101,212,105,101,106,80,100],umber)
      for(let j=0;j<5;j++)line([80+j*3,89+j*3,114,93+j*3,206,91+j*3,243-j*3,83+j*3],
        j%2?ink:'#c47037',1.68)
      line([56,77,82,85,129,88,194,86,223,82,247,71,263,64],ink,6)
      line([56,76,82,84,129,87,194,85,223,81,247,70,263,63],honey,2.44)
      line([74,97,101,104,203,103,235,98,247,90],gold,1.7)
      for(let x=102;x<=219;x+=12){
        dot(x,96,3.2,ink);dot(x,95.7,1.93,honey)
      }
      poly([83,84,83,62,115,62,115,86],red,ink,2)
      for(let x of [87,96,105]){rect(x,67,6,12,ink);rect(x+1,68,4,10,honey)}
      poly([72,66,81,57,86,52,107,52,115,59,124,64,98,67],jade,ink,1.6)
      for(let j=0;j<7;j++)line([86+3.6*j,53,76+j*7,64],vellum,.78)
      line([73,65,99,66,124,63],honey,1.4)
      lamp(77,74,.99);lamp(120,74,1.03)
      line([228,81,228,47,244,47],ink,3.2);lamp(241,56,1.18)
      line([254,77,263,86,274,89,285,85],ink,2.16)
      line([254,76,263,85,274,88,285,84],white,.86)
      for(let j=0;j<84;j++){
        const x=62+rand()*211,y=110+rand()*28
        line([x,y,x+3+rand()*15,y+.28],[ink,gold,white,'#84bfa6'][j%4],.4+rand()*1.65)
      }
      for(let [x,y,w] of [[31,118,1],[73,111,.57],[254,112,.64],[302,128,1.15],[191,123,.52],[-7,135,1.05]]){
        g.save();g.translate(x,y);g.scale(w,w)
        poly([-37,7,-16,0,-7,-10,4,-13,12,-10,13,-6,5,-8,1,-6,4,-1,18,4,40,8,40,22,-37,22],jade)
        line([-32,8,-17,1,-8,-9,1,-12,10,-11,13,-6,7,-8,3,-6,4,-1,9,2,23,6,38,7],white,1.6)
        line([-30,11,-16,4,-5,-5,-1,-6,0,0,12,8,29,10],'#9ccabd',1.1)
        for(let i=0;i<6;i++)dot(rand()*25-9,-rand()*8-10,.6+rand()*.84,white)
        g.restore()
      }
    }
    function fire(x,y,k){
      g.save();g.translate(x,y);g.scale(k,k)
      const flame=[-10,0,-13,-9,-9,-16,-8,-11,-4,-15,-2,-25,3,-20,6,-11,10,-15,12,-6,9,0]
      poly(flame,red,ink,1.24)
      poly([-7,0,-9,-10,-6,-7,-1,-19,4,-8,8,-11,6,0],gold)
      poly([-3,0,-1,-10,2,-5,4,-7,3,0],white)
      poly([-14,-3,14,-3,9,4,3,6,-3,6,-9,4],ink)
      line([-13,-2,13,-2],honey,1.54);line([-6,4,6,4],gold,1.7)
      g.restore()
      if(task!==2)lights.push([x,y-7*k,5*k])
    }
    function posts(){
      vista(192)
      const field=[0,83,74,72,165,82,225,83,315,75,391,84,391,148,0,148]
      poly(field,honey,ink,2);cuts(field,'#986137aa',2,-.4,.78)
      for(let j=0;j<20;j++){
        const x=j*25-40
        line([190+(x-190)*.12,85,190+(x-190)*.48,108,x,141],j%3?ink:umber,2)
        line([190+(x-190)*.16,85,190+(x-190)*.5+2,108,x+3,141],white,1.51)
      }
      for(let s of [-1,1]){
        g.save();g.translate(193,0);g.scale(s,1)
        const hill=[8,119,52,99,86,92,148,93,198,75,198,145,0,145]
        poly(hill,'#746f3b',ink,1.52);cuts(hill,ink,3,.65,1.1)
        line([8,119,52,99,86,92,148,93,198,75],white,1.18)
        for(let x of [136,159,170,183])pine(x,93,32+rand()*33,ink)
        for(let j=0;j<19;j++){
          const x=44+j*5.7,y=115-j*1.2+Math.sin(j*.23)*4
          poly([x,y,x,y-11,x+2.8,y-15,x+5.8,y-11,x+5.8,y-1],umber,ink,1)
          line([x+4,y-11,x+4,y-2],gold,1)
        }
        line([43,108,82,103,115,94,149,86],ink,3)
        line([43,107,82,102,115,93,149,85],honey,.73)
        g.restore()
      }
      const road=[113,145,145,131,181,124,192,117,177,111,158,109,133,108,116,103,120,99,148,104,
        178,105,197,107,218,104,253,98,262,101,241,107,220,110,207,116,212,122,184,136,170,145]
      poly(road,vellum,ink,1.51)
      line([138,142,167,132,193,125,202,118,192,112,167,108],gold,2.2)
      for(let k=0;k<30;k++){
        const y=rand()*15+124
        line([192-2.36*(y-124)-rand()*15,y,194-2.36*(y-124),y],'#80502a99',.67)
      }
      // Western lookout: battered masonry, parapet and an open signal brazier.
      const masonry=[65,99,77,56,121,56,136,98,105,105]
      poly(masonry,vellum,ink,2.3)
      poly([82,61,108,63,105,105,65,99],'#8c7652')
      cuts(masonry,'#532913a0',2.71,-.52,.68)
      for(let j=0;j<6;j++){
        const a=76-j*1.92,b=122+j*2,y=62+j*6.65
        line([a,y,105,y+4,b,y],ink,1.24)
        for(let x=a+7+(j%2)*5;x<b-4;x+=10)line([x,y+2,x-1,y+7],umber,.9)
      }
      for(let [x,y] of [[82,75],[103,87],[115,72]]){
        rect(x-2,y-4,4,8,ink);line([x+2.3,y-3,x+2.3,y+4],white,.91)
      }
      poly([65,98,77,96,79,87,83,83,92,83,97,88,97,102],ink)
      for(let j=0;j<4;j++)rect(81+j*4,88,2.65,10,umber)
      for(let x of [73,91,110,125]){
        line([x,57,x,37],ink,4.23);line([x+.87,58,x+.87,39],gold,1.13)
      }
      poly([63,52,106,55,135,51,127,60,106,64,74,61],ink)
      line([63,53,106,56,135,52],honey,1.74)
      line([72,57,106,60,130,56],gold,1.14)
      rect(67,35,65,5,ink);rect(68,36,63,1,gold)
      for(let j=0;j<6;j++){
        const x=66+11*j
        rect(x,31,8,8,ink);rect(x+1,32,5.4,4.3,vellum)
      }
      fire(101,34,.88)
      pennant(70,15,21)
      for(let j=0;j<9;j++)line([68+j*7,48,69+j*7,53],ink,2)
      line([66,46,107,49,133,45],ink,2.8)
      line([66,45,107,48,133,44],honey,.8)
      // Eastern granary: copper tiles, open timber bents, bundles of wheat.
      poly([246,60,283,65,307,59,307,97,281,104,246,98],red,ink,2.2)
      cuts([247,61,282,65,282,103,247,97],ink,3.25,.03,1.3)
      cuts([283,65,306,60,306,97,283,103],gold,3.12,.03,1.2)
      for(let x of [247,261,282,306]){
        line([x,51,x,99],ink,4);line([x+.89,54,x+.89,97],honey,.93)
      }
      for(let a of [[245,74,282,79,308,73],[243,95,282,102,309,95],[246,87,281,92,306,86]]){
        line(a,ink,3.36);line(a,honey,.84)
      }
      for(let x of [251,264,273,288,297]){
        rect(x,63,6,10,ink);rect(x+1,64,3.9,7.1,honey);rect(x+2,64,1,8,ink)
      }
      poly([264,97,264,85,271,80,279,84,279,101],ink)
      line([265,98,265,85,272,81,278,85,278,99],honey,1)
      for(let [y,w] of [[31,27],[47,44]]){
        const roof=[275-w,y+5,275,y-10,275+w,y+5,281,y+15]
        poly(roof,jade,ink,2.3)
        for(let j=-5;j<=5;j++)line([275+j*1.3,y-7,277+j*w*.17,y+11-Math.abs(j)*.77],j%2?ink:vellum,1)
        line([275-w,y+5,281,y+13,275+w,y+5],gold,2.38)
        line([275-w,y+4,281,y+12,275+w,y+4],white,.76)
      }
      lamp(239,65,.88);lamp(313,65,.88)
      pennant(275,14,29)
      for(let [x,y] of [[301,102],[315,99],[307,92]]){
        dot(x,y,10,ink,6);dot(x,y-1,8,gold,5)
        for(let j=-1;j<2;j++)line([x+j*4,y-5,x+j*4+1,y+4],umber,1)
      }
      for(let side of [-1,1])for(let j=0;j<12;j++){
        const x=side<0?12+j*8:373-j*9,y=99+rand()*24,u=(rand()-.5)*16
        line([x,145,x+u*.72,y+11,x+u,y],ink,2.35)
        line([x+.52,145,x+u*.72+.5,y+11,x+u+.5,y],honey,.9)
        for(let k=0;k<5;k++){
          const a=x+u*(1-k*.052),b=y+2*k
          poly([a,b+3,a-4.2,b-2.7,a-1,b-.82,a,b-4.2,a+1,b-.82,a+4.2,b-2.7],honey,ink,.48)
        }
      }
    }
    function throne(){
      vista(194)
      rect(0,91,387,54,'#b9884a')
      for(let j=-12;j<=12;j++){
        line([193+j*7,88,193+j*31,145],ink,1.26)
        line([194+j*7,88,195+j*31,145],honey,.94)
      }
      for(let y of [95,102,112,127,141])line([0,y,385,y],ink,1.52)
      for(let side of [-1,1]){
        g.save();g.translate(193,0);g.scale(side,1)
        for(let [x,w,h] of [[75,10,96],[110,15,104],[161,24,122]]){
          rect(x-w,0,w*2,h,ink)
          rect(x-w+2,0,w*1.36,h,vellum)
          cuts([x-w+2,0,x+1,0,x+1,h,x-w+2,h],'#91573190',2.7,-.79,.63)
          for(let j=0;j<6;j++){
            const z=x-w+3+j*w*.31
            line([z,0,z,h],j<4?'#845f36':gold,.72+j*.21)
          }
          for(let y of [14,19,h-13,h-8,h-2]){
            rect(x-w-4,y,2*w+8,5.3,ink)
            rect(x-w-3,y+.65,2*w+5,2.41,brassTone)
            rect(x-w-3,y+.73,w+7,1,white)
          }
        }
        const robe=[101,7,132,7,131,76,116,90,101,76]
        poly(robe,dark,ink,2)
        cuts(robe,'#10152559',2.52,.04,.88)
        line([104,6,104,75,116,85,128,75,128,6],honey,1.75)
        line([108,9,108,70,116,78,124,70,124,9],bright,.85)
        crest(g,116,48,1,hero)
        poly([73,121,75,109,82,100,82,90,91,90,91,101,99,107,101,121],ink)
        line([85,93,85,105,82,114],honey,2.25)
        rect(76,113,23,3,gold)
        fire(86,84,.84)
        g.restore()
      }
      for(let j=0;j<5;j++){
        const x=132-j*10,w=122+j*20,y=96+8*j
        poly([x+5,y,x+w-5,y,x+w,y+5,x+w,y+10,x,y+10,x,y+5],umber,ink,1.44)
        rect(x+1,y+3,w-2,2.37,honey);rect(x+1,y+3,w-2,.9,white)
        for(let u=x+2;u<x+w-3;u+=4)line([u,y+7,u+1.23,y+9],ink,.8)
      }
      poly([178,95,208,95,234,143,153,143],red,ink,1.6)
      for(let side of [-1,1])line([193+13*side,96,193+37*side,141],honey,1.55)
      for(let j=0;j<5;j++){
        const w=14+j*4,y=101+j*8
        line([193-w,y,193+w,y],umber,1.37)
      }
      const back=[161,87,156,39,165,40,193,29,218,40,230,39,225,87]
      poly(back,gold,ink,2.4)
      cuts(back,umber,2.3,-.46,.96)
      poly([167,85,163,46,193,35,223,46,219,85],red,ink,2.2)
      cuts([167,85,163,46,193,35,223,46,219,85],umber,6,-.75,.81)
      cuts([167,85,163,46,193,35,223,46,219,85],umber,6,.75,.81)
      for(let side of [-1,1]){
        const x=193+side*33
        rect(x-6,44,12,51,ink);rect(x-4,45,4,49,honey)
        line([x+3,48,x+3,82],gold,1.33)
        dot(x,40,7,ink);dot(x,39,5.5,gold);dot(x-1,38,2.8,white)
      }
      poly([156,84,166,77,220,77,230,84,230,94,156,94],ink)
      rect(160,81,66,8,gold);rect(161,81,64,3,honey)
      for(let k=0;k<7;k++)dot(169+k*8,86,1.3,umber)
      for(let x of [151,235]){
        rect(x-7,71,14,28,ink);rect(x-5,72,7,24,gold)
        dot(x,71,9,ink);dot(x,70,7.6,gold);dot(x,70,5,umber);star(x,70,4.3,white)
        for(let y of [81,92,94])line([x-6,y,x+6,y],honey,1.36)
      }
      const crown=[168,40,157,18,177,28,182,19,186,24,193,11,200,24,205,19,209,28,229,18,218,40]
      poly(crown,honey,ink,2.45)
      poly([168,38,161,24,177,32,193,15,209,32,225,24,217,38],gold)
      line([161,21,176,29,192,13,209,29,225,21],white,1.8)
      for(let [x,y] of [[157,18],[193,11],[229,18]]){
        dot(x,y,3.65,ink);dot(x,y,2.68,honey);dot(x-.6,y-.8,1.17,white)
      }
      poly([166,36,220,36,217,44,169,44],honey,ink,1.85)
      for(let x of [175,183,203,211])dot(x,40,1.85,red)
      poly([185,34,193,23,201,34,193,44],red,ink,1.54)
      poly([188,33,193,26,193,40],white)
      dot(193,60,13.3,ink);dot(193,60,12,honey);dot(193,60,10.83,dark)
      crest(g,193,60,.82,hero)
    }
    const brassTone='#c38841'
    rect(0,0,560,145,wash(0,145,'#d9b26e','#ffedbb','#edce94','#e5bd78'))
    g.save();g.beginPath();g.rect(5,5,376,135);g.clip()
    if(task===0)ferry()
    else if(task===1)posts()
    else throne()
    g.restore()
    // A coat of arms set between sprays of grain, above three blank dies.
    for(let side of [-1,1]){
      g.save();g.translate(470,38);g.scale(side,1)
      const ribbon=[13,3,47,1,63,-4,72,-5,67,1,73,6,50,11,17,15]
      poly(ribbon,dark,ink,1);cuts(ribbon,'#0e142491',1.98,-.55,.63)
      line([15,12,51,8,68,5],honey,.8)
      line([13,5,42,3,63,-1],bright,1.2)
      line([10,14,23,11,33,4,42,-4,56,-10,69,-15],umber,1.5)
      for(let j=0;j<7;j++){
        const x=25+j*6,y=9-j*4.1
        poly([x,y,x-1,y-6,x+2,y-12,x+3,y-5],jade,ink,.67)
        poly([x,y,x+4,y-4,x+12,y-5,x+7,y],gold,umber,.72)
        line([x,y,x+8,y-3],white,.52)
      }
      star(69,-19,3.7,red);star(51,-22,1.97,umber)
      g.restore()
    }
    for(let [r,col] of [[26,ink],[24.6,honey],[23.6,umber],[22.4,vellum],[20,ink],[18,dark]])dot(470,38,r,col)
    for(let j=0;j<32;j++){
      const a=j*pi/16
      dot(470+21.3*Math.sin(a),38+21.3*Math.cos(a),.72,umber)
    }
    crest(g,470,38,1.4,hero)
    for(let s of [-1,1]){
      line([470+s*22,63,470+s*73,63],umber,1.4)
      line([470+s*14,65.7,470+s*70,65.7],umber,.66)
      star(470+s*23,63,3.25,red)
    }
    for(let i=0;i<3;i++){
      const x=418+i*52,y=98,filled=i<stars
      g.save();g.translate(x,y);g.rotate(filled?[-.19,.14,-.065][i]:0)
      const stamp=[],symbol=[]
      for(let j=0;j<88;j++){
        const a=j*pi/44,r=(j%2?22.3:23.9)+rand()*.62
        stamp.push(r*Math.sin(a),r*Math.cos(a))
      }
      for(let j=0;j<10;j++){
        const a=j*pi/5,r=j%2?6.1:14
        symbol.push(r*Math.sin(a),-r*Math.cos(a))
      }
      if(filled){
        poly(stamp,'#a92e1b','#722014',.82)
        dot(0,0,20.4,vellum);dot(0,0,19.45,'#ba321e')
        dot(0,0,16.9,vellum);dot(0,0,15.96,'#aa2b18')
        for(let j=0;j<25;j++)dot(Math.cos(j*pi/12.5)*18.1,Math.sin(j*pi/12.5)*18.1,.58,vellum)
        poly(symbol,'#ffde86',white,.98)
        for(let j=0;j<10;j+=2)poly([0,0,symbol[j],symbol[j+1],symbol[(j+2)%20],symbol[(j+3)%20]],white)
        // Imperfect pressure leaves tiny uninked flecks in each impression.
        for(let j=0;j<123;j++){
          const a=rand()*pi*2,r=8+rand()*15,x=Math.sin(a)*r,y=Math.cos(a)*r
          line([x,y,x+rand()*2.4,y-.65],j%3?'#ffe6a454':'#50140856',.33+.67*rand())
        }
      }else{
        poly(stamp,'#92623515','#865d38ae',.65)
        dot(0,0,20.6,'#8e623b');dot(0,0,19.72,'#f2d5a0')
        for(let j=0;j<28;j++){
          const a=j*pi/14
          line([17*Math.sin(a),17*Math.cos(a),17*Math.sin(a+.117),17*Math.cos(a+.117)],'#946840b8',1.15)
        }
        poly(symbol,'#a574391c','#8a5c3996',1.14)
      }
      g.restore()
    }
    // Deckle, brass rules and leaves pressed into the paper.
    for(let [d,w,col] of [[.9,2,ink],[2.35,.66,white],[4.7,1.35,ink]]){
      g.lineWidth=w;g.strokeStyle=col;g.strokeRect(d,d,560-2*d,145-2*d)
    }
    for(let x of [0,560])for(let y of [0,145]){
      g.save();g.translate(x,y);g.scale(x?-1:1,y?-1:1)
      poly([2,2,30,2,20,6,13,6,6,13,6,20,2,30],ink)
      line([3,19,3,10,10,3,19,3],honey,.8);star(5,5,2.8,white)
      g.restore()
    }
    for(let [x,w,c] of [[379,6.4,ink],[380.3,3.75,vellum],[381.55,1.3,umber]])rect(x,2,w,141,c)
    for(let y of [8,72,137]){
      poly([375,y,382,y-7,389,y,382,y+7],ink)
      star(382,y,4.73,honey)
    }
    for(let x of [411,530])line([x-14,130,x+12,130],umber,.86)
    line([424,130,516,130],red,.74)
    for(let x of [446,470,494])star(x,130,x===470?5.55:2.6,x===470?red:umber)
    for(let i=0;i<3900;i++){
      const x=rand()*560,y=rand()*145
      line([x,y,x+.29+rand()*2.14,y+.46-rand()*.8],i%3?'#461f1027':'#ffedb938',.3+rand()*.51)
    }
    return {flags,lights}
  }
  return function paintGazette(ctx,task,hero,clock=0,stars=0){
    const style=task+'-'+hero+'-'+stars
    if(!last||last.style!==style){
      const page=ctx.canvas?.ownerDocument||(typeof document!=='undefined'&&document)
      const tile=typeof OffscreenCanvas==='function'?new OffscreenCanvas(1120,290)
        :page?page.createElement('canvas'):new ctx.canvas.constructor(1120,290)
      tile.width=1120;tile.height=290
      const bg=tile.getContext('2d')
      bg.scale(2,2);bg.lineCap=bg.lineJoin='round'
      last={tile,style,...impression(bg,task,hero,stars)}
    }
    ctx.save();ctx.lineJoin=ctx.lineCap='round'
    ctx.drawImage(last.tile,0,0,560,145)
    const {poly,line,star,dot}=brush(ctx)
    const [dark,bright]=livery[hero]
    for(let [x,y,w] of last.flags){
      const h=w*.4,sway=Math.sin(clock*2.51+x)*1.56,mid=x+w*.48
      poly([x,y,mid,y-.83,x+w,y+sway,x+w-5,y+h*.5+sway,x+w,y+h+sway,
        mid,y+h-.83,x,y+h],hero===1?bright:dark,ink,1.13)
      line([x,y+.43,mid,y-.36,x+w-.68,y+sway+.43],hero===1?dark:bright,1.55)
      line([x,y+h-.53,mid,y+h-1.36,x+w-.64,y+h+sway-.53],honey,.92)
      star(mid-1,y+h*.44,h*.36,hero===1?ink:white)
    }
    for(let [x,y,r] of last.lights){
      const z=.58+.29*Math.sin(clock*2.4+x)
      star(x,y,r*z,white)
    }
    if(task!==2){
      for(let i=0;i<3;i++){
        const x=(task===0?216:154)+i*13+Math.sin(clock*.68)*4,y=[23,17,25][i]+Math.sin(clock+i)*1.56
        const v=Math.sin(clock*3.28+i)*1.1
        line([x-4,y-1.43+v,x-1,y-.47,x,y+1,x+1.6,y-.72,x+4.3,y-1.94+v],ink,1.39)
      }
    }
    if(task===0)for(let i=0;i<22;i++){
      const x=27+(i*71)%325+Math.sin(clock*1.57+i)*3,y=112+(i*13)%25
      line([x,y,x+3+i%6,y+.27],i%3?white:honey,.73)
    }
    if(task===2){
      for(let x of [107,279]){
        star(x,78,3.14+Math.sin(x+clock*3)*1.51,white)
        for(let i=0;i<3;i++){
          const d=(clock*.44+i*.33)%1
          dot(x+Math.sin(clock+i+x)*5,75-20*d,.74*(1-d)+.3,honey)
        }
      }
      const phase=(1+Math.sin(clock*1.55))*.5
      star(193,32,2+phase*3,white)
    }
    if(stars>0)star(428+52*(stars-1),82,2.95+Math.sin(clock*2)*1.2,white)
    ctx.restore()
  }
})()
