import {readFileSync} from 'node:fs'
const read=n=>readFileSync(new URL(n,import.meta.url),'utf8').trimEnd()

export function practiceParts(){
  return ['muster-plan.js','muster-daily.js','muster-pawn.js','muster-yard.js','poster.js','council-rule.js','council-art.js','council.js','muster-screen.js'].map(read).join('\n')
}
export function practicePage(){
  const script=[
    read('glass-plan.js'),read('glass-draw.js'),read('river-scene.js'),practiceParts(),
    "const labels="+JSON.stringify(JSON.parse(read('muster-ui.json')))+",voices="+JSON.stringify(JSON.parse(read('muster-voices.json')))+";",
    read('muster-page.js')
  ].join('\n')
  return read('muster-layout.html')
    .replace('/* YARD CSS */',()=>read('muster.css')+'\n'+read('poster.css')+'\n'+read('council.css'))
    .replace('/* YARD JS */',()=>script)+'\n'
}
