'use strict'
// node tests/daybook.cjs  (or pass the isolated source path as argv[2])
const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const file=process.argv[2]||path.join(__dirname,'..','src','daybook.js')
const source=fs.readFileSync(file,'utf8')+'\ndayBook'
const key='ModelWars.daybook.v1',span=86400000
const start=Date.parse('2026-12-29T16:00:00.000Z'),day=20817
function store(){
  const values=new Map()
  return {
    values,writes:0,
    getItem(k){return values.get(k)??null},
    setItem(k,v){values.set(k,String(v));this.writes++}
  }
}
function tab(storage,now=start){
  const handlers={}
  const context={
    localStorage:storage,
    addEventListener(type,fn){handlers[type]=fn},
    Date:class extends Date{
      static now(){return now}
      getTimezoneOffset(){throw Error('The device timezone must not influence the issue')}
    }
  }
  const book=vm.runInNewContext(source,context)
  const notify=(newValue,k=key,storageArea=storage)=>handlers.storage({key:k,newValue,storageArea})
  return {book,notify}
}
test('Beijing midnight, leap day, year rollover, epoch, stable seeds and task cycle',()=>{
  const {book}=tab()
  const expected={day,date:'2026-12-30',seed:732979613,task:0}
  assert.deepEqual({...book.issue()},expected)
  assert.deepEqual({...book.issue(start+span-1)},expected)
  assert.deepEqual({...book.issue(start-1)},{day:day-1,date:'2026-12-29',seed:2110513485,task:2})
  assert.equal(book.issue(start+span).task,1)
  assert.equal(book.issue(start+2*span).date,'2027-01-01')
  assert.equal(book.issue(start+3*span).task,0)
  assert.equal(book.issue(Date.parse('2024-02-28T16:00:00Z')).date,'2024-02-29')
  assert.equal(book.issue(-28800000).day,0)
  assert.equal(book.issue(-28800001).task,2)
  for(let i=-400;i<=400;i++){
    const issue=book.issue(start+i*span)
    assert(Number.isInteger(issue.seed)&&issue.seed>=1&&issue.seed<=2147483645)
    assert.equal(issue.day,day+i)
    assert.equal(issue.task,(i%3+3)%3)
  }
})
test('per-hero best, seven calendar days oldest first, and a match finishing after midnight',()=>{
  const storage=store(),{book}=tab(storage)
  const lastNight=book.issue(start-1)
  assert.equal(book.record(day,0,1),true)
  assert.equal(book.record(lastNight.day,3,2),true)
  assert.equal(book.record(lastNight.day,3,0),true)
  assert.equal(book.record(day-3,1,1),true)
  assert.equal(book.record(day-3,2,3),true)
  assert.equal(book.record(day-6,1,2),true)
  assert.equal(book.record(day-7,2,3),true)
  assert.equal(book.best(day-3,1),1)
  assert.equal(book.best(day-3,2),3)
  assert.equal(book.best(day-1,3),2)
  assert.equal(book.best(day,3),0)
  assert.deepEqual([...book.week(day)],[2,0,0,3,0,2,1])
  assert.deepEqual([...tab(storage).book.week(day+1)],[0,0,3,0,2,1,0])
})
test('stale tabs, same-hero lower scores and racing snapshots merge without echo writes',()=>{
  const common=store(),a=tab(common),b=tab(common)
  assert.equal(b.book.best(day,0),0)
  a.book.record(day,0,3)
  b.book.record(day,1,2)
  b.book.record(day,0,1)
  assert.equal(a.book.best(day,1),2)
  assert.equal(tab(common).book.best(day,0),3)
  // Both tabs started from the same empty snapshot, then B overwrote A.
  const concurrent=store(),left=tab(concurrent),right=tab(concurrent)
  left.book.record(day,3,3)
  const first=concurrent.getItem(key)
  concurrent.values.delete(key)
  right.book.record(day,3,1);right.book.record(day,2,2)
  const second=concurrent.getItem(key)
  right.notify(first);left.notify(second)
  const reconciled=concurrent.getItem(key),writes=concurrent.writes
  left.notify(reconciled);right.notify(first);right.notify(reconciled)
  assert.equal(concurrent.writes,writes)
  const fresh=tab(concurrent).book
  assert.equal(fresh.best(day,3),3);assert.equal(fresh.best(day,2),2)
})
test('retain only the latest fourteen calendar days, including gaps and delayed writes',()=>{
  const storage=store(),a=tab(storage),old=tab(storage)
  old.book.record(day-18,2,3)
  for(let i=0;i<20;i++)for(let hero=0;hero<4;hero++)a.book.record(day-19+i,hero,1+hero%3)
  assert.equal(old.book.record(day-15,0,3),false)
  const rows=JSON.parse(storage.getItem(key))
  assert.equal(rows.length,14)
  assert.equal(rows[0][0],day-13);assert.equal(rows.at(-1)[0],day)
  assert.equal(tab(storage).book.best(day-14,0),0)
  a.book.record(day+14,0,2)
  assert.deepEqual(JSON.parse(storage.getItem(key)),[[day+14,2,0,0,0]])
})
test('blocked reads, denied writes and temporary quota failures keep memory scores',()=>{
  for(const store of [undefined,{getItem(){throw Error('denied')},setItem(){throw Error('denied')}}]){
    const {book}=tab(store)
    assert.equal(book.record(day,2,3),false)
    assert.equal(book.record(day,2,1),false)
    assert.equal(book.best(day,2),3)
    assert.deepEqual([...book.week(day)],[0,0,0,0,0,0,3])
  }
  const storage=store(),save=storage.setItem,read=storage.getItem
  const {book}=tab(storage)
  storage.setItem=()=>{throw Error('quota')}
  assert.equal(book.record(day,3,2),false)
  storage.setItem=save
  tab(storage).book.record(day,0,3)
  storage.getItem=()=>{throw Error('blocked read')}
  assert.equal(book.record(day,1,2),false)
  assert.equal(storage.writes,1)
  storage.getItem=read
  assert.equal(book.record(day,3,0),true)
  assert.deepEqual(JSON.parse(storage.getItem(key)),[[day,3,2,0,2]])
})
test('reject malformed storage, injected objects, foreign keys and non-integer values',()=>{
  const storage=store()
  storage.values.set('ModelWars.atlas.v1','[147]')
  for(const text of ['{bad','null','{"__proto__":{"3":3}}','[{"constructor":3}]',
    '[[20817,0,0,0,"3"]]','[[20817,0,0,0,4]]','[[20817,0,0,0,2.5]]',
    '[[20817,0,0,0,{"__proto__":3}]]','[[20817,0,0,0,3,2]]',' '.repeat(1100)]){
    storage.values.set(key,text)
    const {book}=tab(storage)
    assert.equal(book.best(day,3),0)
    assert.equal(book.record(day,0,1),true)
    assert.equal(book.best(day,0),1)
  }
  const {book,notify}=tab(storage)
  notify('[[20817,3,3,3,3]]','ModelWars.atlas.v1')
  notify('[[20817,3,3,3,3]]',key,store())
  for(const invalid of ['__proto__','0',null,NaN,Infinity,2.4,{},[],false]){
    assert.equal(book.record(invalid,0,3),false)
    assert.equal(book.record(day,invalid,3),false)
    assert.equal(book.record(day,3,invalid),false)
    assert.equal(book.best(day,invalid),0)
  }
  assert.equal(book.record(day,4,3),false);assert.equal(book.record(day,3,-1),false)
  assert.equal(book.best(day,3),0)
  assert.equal(storage.values.get('ModelWars.atlas.v1'),'[147]')
  assert.deepEqual([...storage.values.keys()].sort(),['ModelWars.atlas.v1',key])
})
