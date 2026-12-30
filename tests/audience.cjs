const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const audienceRace=Function(fs.readFileSync(path.join(__dirname,'../src/audience.js'),'utf8')+'\nreturn audienceRace')()
const live=[0,1,2,3].map(i=>({i})),flags=(...ids)=>ids.map(owner=>({owner}))
{
  const race=audienceRace(0,0)
  assert.equal(race.goal,100);assert.equal(race.limit,90)
  assert.equal(race.tick(.25,flags(0,0),0,live),null)
  race.tick(.75,flags(1,0),-1,live)
  race.tick(1,flags(0,0),-1,live)
  assert.deepEqual(race.stats(),{users:[23,10,0,0],seconds:88,posts:2,crown:.25,held:2})
  const snapshot=race.stats()
  snapshot.users[0]=100
  assert.equal(race.stats().users[0],23)
}
{
  const race=audienceRace(1,2)
  assert.equal(race.goal,150);assert.equal(race.limit,110)
  race.tick(14.95,flags(2),-1,live)
  race.tick(.05,flags(-1),-1,live)
  race.tick(30,flags(2,2),-1,live)
  assert.deepEqual(race.stats(),{users:[0,0,106,0],seconds:65,posts:2,crown:0,held:30})
  const win=race.tick(50,flags(2,2),-1,live)
  assert.deepEqual(win,{won:true,leader:2})
  assert.equal(race.stats().users[2],152)
  assert.equal(race.stats().seconds,50)
  const before=race.stats()
  assert.equal(race.tick(200,flags(1,1),1,live),win)
  assert.deepEqual(race.stats(),before)
}
{
  const race=audienceRace(2,1)
  assert.equal(race.goal,200);assert.equal(race.limit,130)
  race.tick(45,flags(),1,live)
  // The previous holder needs 20 seconds. A last-second change of the
  // featured slot would make city 0 win if the entire frame were awarded.
  assert.deepEqual(race.tick(60,flags(1),0,live),{won:true,leader:1})
  assert.deepEqual(race.stats(),{users:[80,200,0,0],seconds:65,posts:1,crown:45,held:20})
}
{
  const race=audienceRace(2,3)
  race.tick(35,flags(0,3),0,live)
  assert.deepEqual(race.tick(120,flags(0,3),0,live.slice(1)),{won:true,leader:3})
  assert.deepEqual(race.stats().users,[175,0,0,130])
}
{
  const tie=audienceRace(2,3)
  assert.deepEqual(tie.tick(135,flags(2,3),-1,live),{won:true,leader:3})
  assert.equal(tie.stats().seconds,0)
  assert.deepEqual(tie.stats().users,[0,0,130,130])
  assert.deepEqual(audienceRace(0,0).tick(125,[],-1,live),{won:false,leader:-1})
}
console.log('Audience race checks passed')
