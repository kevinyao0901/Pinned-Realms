function checkHistory(code){
  const book=eval(code+'\n;battleArchive()')
  const check=(flag,name)=>{if(!flag)throw Error(name)}
  book.reset()
  const towns=[36,36,36,36].map(hp=>({hp}))
  const units=[{x:40.1,y:80.5,team:1,hp:4,hold:true},{team:4,hp:2}],sites=[{owner:-1}],gates=[{hp:24}]
  function snap(t,force=false){book.capture(t,towns,units,sites,gates,0,-1,force)}
  snap(0);snap(.43)
  const a=book.read().frames[0]
  check(book.read().frames.length===1&&a.totals[1]===1&&a.army[2]===5,'hold and interval')
  units[0].x=985;sites[0].owner=1;gates[0].hp=0;towns[2].hp=0
  snap(1);snap(1.76,true)
  check(a.army[0]===40&&a.gates[0]&&a.sites[0]===-1&&a.hp[2]===36,'frozen frames')
  check(book.read().events.at(-1).id==='fallen'&&book.read().fall[2]===1,'the capital fell')
  check(book.index(1.5)===2,'event seek')
  book.note(1.76,'flank',1,'',10);book.note(1.78,'flank',1,'',10)
  check(book.read().events.length===2,'cooldown')
  snap(1.76,true)
  check(book.read().frames.length===3,'no repeated timestamp')
  book.reset()
  check(!book.read().frames.length&&!book.read().events.length,'new match')
  units[0].x=3249;units[0].y=1559
  for(let i=1;i<8;i++)sites.push({owner:i%4})
  snap(0)
  const edge=book.read().frames[0]
  check(edge.army[0]===3249&&edge.army[1]===1559&&edge.sites[7]===3,'far corner and eighth outpost')
}
checkHistory(require('node:fs').readFileSync('src/record.js','utf8'))
console.log('Chronicle snapshots verified')
