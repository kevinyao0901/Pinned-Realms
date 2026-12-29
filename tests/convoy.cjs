function checkBackup(src){
  const factory=eval(src+'\n;makeConvoy')
  const check=(v,msg)=>{if(!v)throw Error(msg)}
  const m=factory(0)
  const s=m.s
  check(m.point(1,0).x===94&&m.point(2,1e6).x===817,'shared endpoints')
  check(m.incoming(0)===3&&m.incoming(1)===2&&m.incoming(2)===2,'scout reports')
  check(m.setLane(0)&&m.move(0,2)&&m.move(0,1),'free pre-battle moves')
  check(!m.fire(0)&&m.start()&&!m.start()&&!m.setLane(2),'seal the route')
  check(!m.fire(1)&&s.pulse===1,'empty lane preserves pulse')
  m.tick(.02)
  check(m.fire(0)&&!m.fire(0)&&s.echoes[0].lock>1,'pulse')
  check(m.move(0,0)&&!m.move(0,1),'transfer delay')
  m.tick(70)
  check(s.clock<.21,'resume does not skip the wave')
  const g=factory(1),v=g.s
  g.start()
  function heavy(){
    v.cart.hp=1
    v.echoes.push({lane:v.lane,d:8,hp:20,max:20,heavy:true,speed:20,lock:0,touched:false})
    g.tick(.01)
  }
  heavy();check(v.cart.hp===3&&v.reset,'Reset on the first lethal hit')
  heavy();check(v.cart.status==='lost','no second Reset')
  const a=factory(2)
  a.move(0,2);a.start();a.tick(.1)
  check(a.s.echoes[0].lock>3&&a.s.bindAt>20,'first bind')
  const k=factory(3)
  k.move(0,2);k.start();k.s.guards[0].hits=3;k.tick(.1)
  check(k.s.fx.some(x=>x.kind==='twin'),'fourth volley')
  function finish(damage){
    const q=factory(0),state=q.s
    q.start();state.wave=2;state.part=12;state.delivered=3;state.cart.status='safe'
    state.breaches=damage
    q.tick(.025)
    return state.outcome
  }
  check(finish(0)==='secret'&&finish(1)==='won','repair cannot undo a breach')
}
checkBackup(require('node:fs').readFileSync('src/convoy.js','utf8'))
console.log('Last Backup tactics verified')
