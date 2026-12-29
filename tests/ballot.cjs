function voteChecks(source){
  const factory=eval(source+'\n;makeBallot')
  const eq=(a,b,msg)=>{if(a!==b)throw Error(msg+' '+a+' / '+b)}
  const mid={x:500,y:500},p=[0,0,0,1,1,1].map(owner=>({owner}))
  const army=Array.from({length:6},()=>({...mid,hp:4,team:0}))
  const ext={...mid,hp:4,team:1}
  const m=factory('rush'),s=m.s
  m.update(29,1,p,army,mid)
  eq(s.open,false,'before poll')
  m.update(30.5,1,p,army,mid)
  eq(s.support[0],.5,'only elapsed time after the opening')
  m.update(31,0.5,p,[...army,ext],mid)
  eq(s.support[0],.5,'two cities freeze the count')
  m.update(32,1,p,[...army,{...ext,x:555},{...ext,hp:0},{...ext,team:4}],mid)
  eq(s.support[0],1.5,'boundary, casualties and neutrals excluded')
  m.update(33,1,p,army.slice(0,5),mid)
  eq(s.support[0],1.5,'quorum needed')
  p[0].owner=-1;m.update(35,2,p,army,mid);p[0].owner=0
  eq(s.support[0],1,'posts required')
  m.update(39,4,p,[],mid);eq(s.support[0],0,'empty throne')
  const rivals=army.map(()=>({...ext}))
  m.update(83.9,44.9,p,rivals,mid)
  eq(s.winner,-1,'time threshold')
  m.update(84,.1,p,rivals,mid)
  eq(s.winner,1,'rival ballot victory')
  m.update(130,46,p,army,mid)
  eq(s.winner,1,'outcome locked')
  const a=factory('standard'),b=factory('conquest')
  a.update(120,1,p,army,mid);eq(a.s.open,false,'standard delay')
  b.update(3600,1,p,army,mid);eq(b.s.open,false,'conquest only')
}
voteChecks(require('node:fs').readFileSync('src/ballot.js','utf8'))
console.log('Vote conditions and contested throne verified')
