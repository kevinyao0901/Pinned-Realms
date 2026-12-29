const path=require('node:path'),fs=require('node:fs'),vm=require('node:vm')
const read=id=>fs.readFileSync(path.join(__dirname,'../src/'+id+'.js'),'utf8')
const lib=vm.runInNewContext(read('glass-plan')+'\n'+read('glass-draw')+'\n;[planGlass,selectionPace,drawGlass]')
function checkGlass(planGlass,selectionPace,drawGlass){
 const checks=(v,label)=>{if(!v)throw Error(label)}
 const fail=(label,info)=>{throw Error(label+' '+JSON.stringify(info))}
 let total=0,shown=0
 for(const [w,h]of [[390,430],[306,290],[839,275],[666,151],[198,152],[300,630],[900,540],[388,202]]){
 for(const k of [.14,.38,1.2,2.45]){
 for(const x of [-3,0,11,.24*w,.5*w,.8*w,w-1,w,w+4]){
 for(const y of [0,4,h*.2,h*.5,h*.8,h-4,h]){
   const p=planGlass(w,h,x,y,k)
   total++
   if(!p)continue
   shown++
   const {px,py,r,sx,sy,sw,sh,dx,dy,dw,dh}=p
   if(px-r-7<0||px+r+7>w||py-r-3<0||py+r+24>h)fail('Off-screen glass',{w,h,x,y,p})
   if(sx<0||sy<0||sx+sw>w+.0001||sy+sh>h+.0001)fail('Invalid crop',{w,h,x,y,p})
   if(dx< -r-.0001||dy< -r-.0001||dx+dw>r+.0001||dy+dh>r+.0001)fail('Invalid target',{w,h,x,y,p})
   if(Math.hypot(px-Math.max(0,Math.min(x,w)),py-y)<r+25)fail('Hand overlap',p)
 }}}}
 checks(shown>total*.8,'Lens rarely visible')
 checks(planGlass(160,80,20,0,1)===null&&planGlass(390,430,NaN,30,1)===null,'Tiny field or invalid input')
 checks(selectionPace(1,true,true)===.35&&selectionPace(2,true,true)===0,'Assist enabled')
 checks(selectionPace(2,false,true)===1&&selectionPace(2,true,false)===1,'Resumes and respects modes')
 let stack=0,source
 const noop=()=>{}
 const ctx=new Proxy({save(){stack++},restore(){stack--},measureText:()=>({width:86}),drawImage:(...args)=>{if(!source)source=args}},{get:(o,k)=>o[k]||noop})
 const field={width:780,height:860},buffer={width:224,height:224,getContext:()=>ctx}
 const p=planGlass(390,430,0,0,.25)
 drawGlass(ctx,field,390,430,p,12,.35,{count:'Units'},buffer)
 checks(stack===0&&source[0]===field&&source[1]===0&&source[2]===0,'Visible canvas only')
 return {total,shown}
}
console.log('Loupe positions checked',checkGlass(...lib))
