const fs=require('node:fs'),path=require('node:path')
const [leagueRules,leagueLedger]=Function(fs.readFileSync(path.join(__dirname,'../src/league-rule.js'),'utf8')+'\nreturn [leagueRules,leagueLedger]')()
function checkLeague(leagueRules){
  const r=leagueRules(),check=(x,m)=>{if(!x)throw Error(m)}
  for(const seed of [1,2,2147483644,2147483645]){
    const maps=[0,1,2].map(i=>r.seedFor(seed,i))
    check(maps[0]===seed&&new Set(maps).size===3&&maps.every(n=>n>0&&n<=2147483645),'valid distinct seeds')
  }
  const ref=r.referee(),all=[true,true,true,true],none=[0,0,0,0],army=[66,5,60,15]
  check(!ref.watch(.5,all,2,none,army,-1,false),'no premature scores')
  ref.clash(1);ref.clash(-1);ref.clash(3);ref.clash(7)
  const a=ref.watch(2,all,2,[0,3,0,0],army,1,false)
  check(r.validLeg(a)&&r.place(a).map(v=>v.id).join()==='1,2,0,3','public vote beats crown')
  check(r.place(a).map(v=>v.points).join()==='5,3,0,0','no idle points')
  check(ref.watch(5,all,-1,none,army,2,false)===a,'no second settlement')
  const towns=[0,1,2,3].map(i=>({i})),teams=[{team:0,hp:4},{team:2,hp:1},
    {team:2,hp:0},{team:4,hp:2}]
  const sample=r.referee()
  check(!sample.sample(.4,towns,0,[],teams,-1,false),'throne is an integer, not a point')
  const leg=sample.sample(.6,towns,0,[{owner:2}],teams,2,false)
  check(leg[0][2]===10&&leg[0][5]===1&&leg[2][0]===1&&leg[2][4]===1,'throne zero, vote and surviving armies')
  check(sample.sample(.5,towns,1,[],teams,-1,true)===leg,'sample cannot settle twice')
  const last=r.referee()
  last.clash(0)
  const conquest=last.sample(.025,[towns[0]],-1,[{owner:2}],teams,2,true)
  check(conquest[0][0]===1&&conquest[2][0]===0&&!conquest[2][3]&&r.validLeg(conquest),'last army first even with a stale poll or flag')
  const fallen=r.referee().sample(.025,towns.slice(1),-1,[],teams,-1,true)
  check(fallen.every(row=>!row[0])&&fallen[0][1]===25,'a fallen sovereign does not award a vote')
  const s=r.referee()
  for(let i=0;i<4;i++)s.clash(i)
  s.watch(1,all,0,none,army,-1,false)
  s.watch(4,[false,true,true,true],2,none,army,-1,false)
  const b=s.watch(1,[false,false,true,true],-1,[1,2,3,1],army,-1,true)
  check(r.validLeg(b)&&r.place(b).map(v=>v.id).join()==='2,3,1,0','exit order then throne')
  const c=[[0,0,12,2,11,1],[0,0,12,2,11,1],[0,0,10,2,11,1],[0,12,19,3,12,1]]
  check(r.place(c).map(t=>t.rank).join()==='1,1,3,4','exact tie')
  check(r.standings([c])[1].rank===1,'joint champions')
  const d=c.map((t,i)=>[0,0,3,0,[3,4,1,2][i],1])
  const total=r.standings([a,b,d])
  check(total.map(t=>t.id).join()==='1,2,3,0'&&total[0].score===11,'three rounds combined')
  const data={id:'s-55',seed:71,hero:0,legs:[a,b]}
  check(r.same(data,r.read(JSON.parse(JSON.stringify(data)))),'valid save')
  const adjusted={...data,maps:[71,87123]}
  check(r.read(adjusted).maps[1]===87123&&!r.same(adjusted,data),'accepted map retained')
  check(!r.read({...data,maps:[71]})&&!r.read({...data,maps:[71,0]}),'invalid map history')
  check(!r.same(data,{...data,legs:[b,a]})&&!r.same(data,{...data,hero:3}),'stale save')
  for(const bad of [null,{},'yes',{...data,id:'<img>'},{...data,hero:4},{...data,seed:0},
    {...data,legs:[a,b,c,d]},{...data,legs:[a,b,-1]},{...data,legs:[[[0,0,NaN,2,3,1],...b.slice(1)]]},
    {...data,legs:[a.map(t=>[1,...t.slice(1)])]}])check(!r.read(bad),'malformed save')
  const permutations=arr=>arr.length?arr.flatMap(k=>permutations(arr.filter(n=>n!==k)).map(r=>[k,...r])):[[]]
  const perm=permutations([0,1,2,3])
  for(const order of perm){
    const board=r.standings([a,b,d].map(m=>order.map(k=>m[k])))
    for(const row of board){
      const old=total.find(x=>x.id===order[row.id])
      check(row.rank===old.rank&&row.score===old.score,'portrait order has no weight')
    }
  }
  return perm.length
}
function checkLeagueLedger(leagueLedger,leagueRules){
  const r=leagueRules(),check=(x,m)=>{if(!x)throw Error(m)}
  const kv=new Map(),disk=()=>({getItem:k=>kv.get(k),setItem:(k,v)=>kv.set(k,v)})
  const l=leagueLedger(r,disk),other=leagueLedger(r,disk),season={id:'job-5',seed:100,hero:3,legs:[]}
  check(!l.read(3)&&l.put(null,season),'start season')
  check(!l.read(2)&&l.put(null,{...season,hero:2,seed:7}),'independent slots')
  const prior=other.read(3),leg=[[1,0,40,3,19,1],[0,0,30,2,12,1],[0,20,0,0,0,0],[0,0,6,1,12,1]]
  const next={...season,legs:[leg]}
  check(l.put(season,next)&&!other.put(prior,next),'stale result rejected')
  check(r.same(next,other.read(3))&&other.read(2).seed===7,'no unrelated writes')
  for(const fail of [()=>{throw Error('disabled')},()=>({getItem:()=>null,setItem:()=>{throw Error('quota')}})]){
    const temp=leagueLedger(r,fail)
    check(temp.put(null,season)&&temp.put(season,next)&&!temp.persistent(3)&&r.same(temp.read(3),next),'transient storage')
  }
  kv.set('ModelWars.League.1.2','{')
  check(l.read(2)===null&&r.same(l.read(3),next),'isolated corruption')
}
checkLeagueLedger(leagueLedger,leagueRules)
console.log('League standings and storage passed. Orders checked',checkLeague(leagueRules))
