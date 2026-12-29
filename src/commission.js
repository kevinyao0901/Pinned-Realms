// The two tasks for each chancellor share no progress with other free battles.
// Validate the save before using a banner index to address art or copy.
function makeHonorBook(input){
  const seats=[0,1,2,3]
  const valid=(i,n)=>Number.isInteger(n)&&n>=i*2&&n<=i*2+1
  const masked=n=>Number.isInteger(n)&&n>=0&&n<256?n:0
  const earned=masked(input?.earned)
  const has=n=>Number.isInteger(n)&&n>=0&&n<8&&(data.earned&(1<<n))!==0
  const data={earned,wear:[],next:[]}
  for(const i of seats){
    const worn=input?.wear?.[i],goal=input?.next?.[i]
    data.wear.push(valid(i,worn)&&has(worn)?worn:-1)
    data.next.push(valid(i,goal)?goal:has(i*2)&&!has(i*2+1)?i*2+1:i*2)
  }
  let task=null
  function wear(i,n){
    if(!seats.includes(i)||n!==-1&&(!valid(i,n)||!has(n)))return false
    data.wear[i]=n;return true
  }
  function choose(i,n){
    if(task||!seats.includes(i)||!valid(i,n))return false
    data.next[i]=n;return true
  }
  function begin(i){
    if(!seats.includes(i)||task)return false
    const n=data.next[i]
    task={n,i,need:n===0?2:n===4?12:1,done:0,complete:false,fresh:false}
    return true
  }
  function advance(value){
    if(!task||task.complete||!Number.isFinite(value))return false
    const {i,n,need}=task
    task.done=Math.min(need,Math.max(task.done,value))
    if(task.done+1e-6<need)return false
    task.done=need;task.complete=true;task.fresh=!has(n)
    data.earned|=1<<n
    if(data.wear[i]<0&&task.fresh)data.wear[i]=n
    const sibling=n^1
    if(!has(sibling))data.next[i]=sibling
    return true
  }
  function sample(sites,seconds){
    return task?.n===0?advance(sites):task?.n===4?advance(seconds):false
  }
  const signal=['','aid','cast','summon','','flank','breach','cast']
  function observe(event,side){
    if(!task||task.i!==side||!event||signal[task.n]!==event)return false
    return advance(1)
  }
  function reset(){task=null}
  return {data,has,wear,choose,begin,sample,observe,reset,read:()=>task,
    total:()=>Array.from({length:8},(_,n)=>Number(has(n))).reduce((a,b)=>a+b,0)}
}
