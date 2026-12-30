// A lookout belongs to its garrison, never to the last army to visit.
// Its location is public terrain. Its condition is subject to the fog.
function bridgeWatch(){
  let sites=[],active=0
  function open(bridges,river,widthAt){
    clear()
    for(const index of [0,2]){
      const y=bridges[index],center=river(y)
      for(const side of [-1,1]){
        const x=center+side*(widthAt(y)+27)
        sites.push({x,y,center,side,far:center-side*98,guards:[0,0,0,0]})
      }
    }
  }
  function clear(){sites=[];active=0}
  function scan(units,time,me){
    const previous=active
    active=0
    for(const p of sites)p.guards.fill(0)
    for(const u of units){
      if(!u.hold||!(u.dig>=2)||u.lock>time||u.hp<=0||u.post||!(u.team>=0&&u.team<4))continue
      for(const p of sites){
        if((u.x-p.center)*p.side<=0||(u.x-p.x)**2+(u.y-p.y)**2>68**2)continue
        p.guards[u.team]++
        break
      }
    }
    for(let j=0;j<sites.length;j++)if(sites[j].guards[me]>=2)active|=1<<j
    return sites.find((p,j)=>(active&~previous)&(1<<j))
  }
  function vision(team,sources,weather){
    for(const p of sites)if(p.guards[team]>=2)sources.push({x:p.far,y:p.y,r:122*weather})
  }
  function bank(city,index){
    return sites.filter(p=>(city.x-p.center)*p.side>0)[index]
  }
  function lights(p,me,seen){
    if(p.guards[me]>=2)return me
    return seen(p)?p.guards.findIndex(n=>n>=2):-1
  }
  function radar(g,me,seen,colors){
    g.save()
    for(const p of sites){
      const side=lights(p,me,seen)
      g.fillStyle=side<0?'#b99a67':colors[side].light
      g.strokeStyle='#2a1c2b';g.lineWidth=7
      g.beginPath();g.moveTo(p.x,p.y-22);g.lineTo(p.x+15,p.y);g.lineTo(p.x,p.y+22);g.lineTo(p.x-15,p.y);g.closePath()
      g.fill();g.stroke()
    }
    g.restore()
  }
  function draw(g,me,seen,colors,scale,seconds,mark){
    for(const p of sites){
      const target=mark?.x===p.x&&mark?.y===p.y
      const side=lights(p,me,seen),lit=side>=0
      const glow=lit?colors[side].light:'#fece83'
      g.save();g.translate(p.x,p.y)
      if(target||p.guards[me]===1){
        g.strokeStyle='#fff4b6bf';g.lineWidth=1.7/scale;g.setLineDash([6/scale,4/scale])
        g.beginPath();g.arc(0,0,68,0,Math.PI*2);g.stroke();g.setLineDash([])
      }
      g.translate(0,-24)
      const poly=(points,fill,stroke)=>{
        g.beginPath();g.moveTo(...points[0])
        for(let j=1;j<points.length;j++)g.lineTo(...points[j])
        g.closePath();g.fillStyle=fill;g.fill()
        if(stroke){g.strokeStyle=stroke;g.lineWidth=1.1;g.stroke()}
      }
      g.fillStyle='#1c151988';g.beginPath();g.ellipse(4,4,12,4,0,0,7);g.fill()
      poly([[-9,3],[-6,-11],[6,-11],[9,3],[0,6]],'#826348','#2d2521')
      poly([[-8,3],[-5,-10],[0,-9],[0,5]],'#c4a17a')
      poly([[-10,-14],[10,-14],[7,-9],[0,-7],[-7,-9]],'#50352b','#301922')
      poly([[-10,2],[0,5],[10,2],[10,5],[0,8],[-10,5]],'#574030','#302321')
      poly([[-7,-5],[0,-3],[7,-5],[7,-3],[0,-1],[-7,-3]],'#9b754b','#644734')
      poly([[0,-8],[3,-4],[0,1],[-3,-4]],glow,'#422c22')
      g.fillStyle='#f8ce88';g.fillRect(-10,-15,20,2)
      g.fillStyle='#b4844d';g.fillRect(-8,-11,16,1)
      for(const side of [-1,1]){
        g.fillStyle='#563122';g.fillRect(8*side-1,-18,2,6)
        g.fillStyle='#ffe798';g.fillRect(8*side-1,-19,2,2)
      }
      if(lit){
        const f=1.7*Math.sin(seconds*7+p.y)
        const light=g.createRadialGradient(0,-19,1,0,-19,33+f)
        light.addColorStop(0,'#fffcaac9');light.addColorStop(.38,'#ffae4070');light.addColorStop(1,'#ff672000')
        g.fillStyle=light;g.fillRect(-36,-56,72,74)
        g.fillStyle='#f56819';g.beginPath();g.moveTo(-6,-15)
        g.bezierCurveTo(-9,-20,-4,-24,-5,-29)
        g.quadraticCurveTo(-2,-26,-3,-23)
        g.bezierCurveTo(0,-26,-1,-30,2+f,-34)
        g.quadraticCurveTo(1,-29,5,-23)
        g.quadraticCurveTo(7,-25,7,-27)
        g.quadraticCurveTo(9,-20,5,-15);g.fill()
        g.fillStyle='#ffeb68';g.beginPath();g.moveTo(-5,-15)
        g.bezierCurveTo(-6,-20,1,-21,1-f,-29)
        g.quadraticCurveTo(6,-20,4,-15);g.fill()
        g.fillStyle='#ffffda';g.beginPath();g.ellipse(0,-17,3,3.6,0,0,7);g.fill()
        for(let j=0;j<4;j++){
          const d=(seconds*13+j*7)%26
          g.fillStyle=j%2?'#fffcc1':'#ffe388'
          g.fillRect(Math.sin(d*.28+j)*7,-23-d,1.2,1.8)
        }
      }
      g.translate(0,-38);g.scale(1/scale,1/scale)
      if(!p.guards[me]&&!target){
        poly([[0,-6],[5,0],[0,6],[-5,0]],lit?glow:'#524132','#ffe199')
      }
      g.restore()
    }
  }
  function badges(g,me,scale,mark){
    for(const p of sites){
      const value=p.guards[me],ready=value>=2
      if(!value&&!(mark?.x===p.x&&mark?.y===p.y))continue
      g.save()
      g.translate(p.x+p.side*32,p.y-48)
      g.scale(1/scale,1/scale)
      g.translate(p.side*9,-5)
      g.font='bold 12px system-ui';g.textAlign='center';g.textBaseline='middle'
      g.fillStyle='#141827f7';g.fillRect(-16,-9,32,18)
      g.strokeStyle=ready?'#80ddb9':'#d4a962';g.lineWidth=1;g.strokeRect(-16.5,-9.5,33,19)
      g.fillStyle=ready?'#baf8d8':'#fff1c4';g.fillText(ready?'2/2':value+'/2',0,0)
      g.restore()
    }
  }
  return {open,clear,scan,vision,bank,draw,badges,radar,positions:()=>sites.map(({x,y})=>({x,y})),count:()=>sites.filter((_,j)=>active&(1<<j)).length}
}
const riverWatch=bridgeWatch()
