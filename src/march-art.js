// 46 x 58, with the point of the ground pin at (16,55).
function drawMarchFlag(g,i,final,color,clock=0){
  const ink='#0c1528',night='#162439',ivory='#fff9db',gold='#ffcd46'
  const silk=final?gold:(color||'#67caff')
  const phase=clock*3.2+i*.72,wave=Math.sin(phase)*1.44,fold=Math.cos(phase)*.47
  function path(p,fill,edge,width=1){
    g.beginPath();g.moveTo(p[0],p[1])
    for(let j=2;j<p.length;j+=2)g.lineTo(p[j],p[j+1])
    if(fill){g.closePath();g.fillStyle=fill;g.fill()}
    if(edge){g.strokeStyle=edge;g.lineWidth=width;g.stroke()}
  }
  function line(p,c,w){path(p,null,c,w)}
  g.save()
  g.lineJoin=g.lineCap='round';g.setLineDash([])
  // The counter-streamers give a pale standard its silhouette in fog.
  path([15,9,9,9.7+fold,2,7.9+wave,5,12+wave,1.8,15.8+wave,8,16.6+fold,15,14.6],
    silk,ink,1.83)
  path([15,12.2,12,21.6,6.8,26.48-wave,6.6,20.1-wave,10.2,14.2],silk,ink,1.61)
  line([3.1,9.1+wave,9,11+fold,14,10.3],ivory,.91)
  // A high-contrast shaft terminates at the exact destination, not its shadow.
  line([16,6,16,49],ink,4.96)
  line([16,6,16,49],final?gold:'#e5c68a',2.32)
  line([15.5,8,15.5,48],ivory,.81)
  path([12.7,46,19.3,46,16,55],ink)
  path([14.34,47.1,17.66,47.1,16,52.7],final?gold:ivory)
  for(let y of [34.3,44.9]){
    line([13.65,y,18.35,y],ink,3.12);line([13.65,y-.18,18.35,y-.18],silk,1.18)
  }
  // Keep the lower edge and fly in motion without moving the numeral.
  const end=final?[44.4,9+wave,41.4,19.7+wave,44.4,31+wave]:
    [44.4,8.82+wave,40.87,20+wave,44.4,31.3+wave]
  const cloth=[16.87,8.31,24,7.21+fold,34,8.63+fold,...end,34,31.77+fold,25,31.38,16.87,32.64]
  path(cloth,silk,ink,2.21)
  line([17.84,9.28,24,8.19+fold,34,9.61+fold,43,10+wave],ivory,1.04)
  line([17.8,31.13,25,29.88,34,30.43+fold,42.89,30+wave],final?'#a95818':'#16234265',1.14)
  line([17.9,10.6,17.9,29.78],'#1b1b366b',1.06)
  if(final){
    path([10.43,1.98,13.51,4.1,16,1.08,18.49,4.1,21.57,1.98,20.21,8.86,11.79,8.86],
      gold,ink,1.58)
    line([12.41,7.24,19.59,7.24],ivory,1.24)
    path([16,3.2,17.31,5.05,16,6.49,14.69,5.05],'#9b3b19')
    path([35.45,30.04,40.3,30.26,42.01,38.26,38.74,36.18,36.33,39.19],gold,ink,1.49)
    line([37.69,31.22,38.06,34.58],ivory,.94)
  }else{
    path([16,1.52,19.74,5.49,16,9.95,12.26,5.49],silk,ink,1.54)
    path([16,2.51,16,8.31,13.41,5.46],ivory)
  }
  // A common dark enamel field keeps every team, including white, legible.
  path([20.49,10.47,28.71,9.6,37.26,10.89,36.96,26.89,28.8,31.01,20.49,27.03],
    night,final?ivory:ink,1.07)
  g.translate(28.85,19.77)
  g.beginPath()
  switch(i){
    case 1:
      g.moveTo(-3.14,-3.07);g.lineTo(.66,-6.32);g.lineTo(.66,6.06)
      g.moveTo(-3.03,6.06);g.lineTo(4.04,6.06)
      break
    case 2:
      g.moveTo(-4.06,-3.55)
      g.bezierCurveTo(-2.87,-8.41,5.91,-7.02,3.76,-1.97)
      g.quadraticCurveTo(2.99,.06,-4.06,6.03);g.lineTo(4.17,6.03)
      break
    case 3:
      g.moveTo(-3.81,-5.33)
      g.bezierCurveTo(3.89,-9.44,7.58,-.72,-.86,-.41)
      g.bezierCurveTo(7.64,-.51,4.92,9.71,-4.11,5.27)
      break
    case 4:
      g.moveTo(2.16,6.36);g.lineTo(2.16,-6.56)
      g.lineTo(-4.73,2.08);g.lineTo(4.72,2.08)
      break
  }
  g.lineWidth=3.19;g.strokeStyle=final?'#ffdf6f':'#fffefa';g.stroke()
  g.restore()
}
