import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const read=name=>fs.readFileSync('src/'+name,'utf8').replace(/^\uFEFF/,'').replaceAll('\r','')
const assets=fs.readdirSync('assets').filter(t=>/^(asset|ending)\d\.webp$/.test(t)).sort()
if(assets.length!==13)throw Error('13 assets required')
fs.mkdirSync('dist',{recursive:true})
for(const edition of ['Desktop','Mobile']){
 const mobile=edition==='Mobile', label=mobile?'手机版':'电脑版'
 const css=[read('game.css'),read('bonds.css'),mobile?read('mobile8.css'):''].join('\n')
 const js=read('game.js').replace('/* BONDS */',()=>read('bonds.js')).replace('/* MOBILE */',()=>mobile?read('mobile8.js'):'')
 new Function(js)
 for(const offline of [true,false]){
 const target=offline?'dist/Pinned-'+edition+'.html':edition.toLowerCase()+'.html'
 const jump=offline?'':'<a id="switchEdition" href="'+(mobile?'desktop':'mobile')+'.html">切换至'+(mobile?'电脑':'手机')+'版</a>'
 const html=read('layout.html').replace('<!-- SWITCH -->',jump).replace('<small>唯一置顶</small>','<small>唯一置顶 · '+label+'</small>')
 const images=assets.map(file=>{
 let path='assets/'+file
 if(offline)path='data:image/webp;base64,'+fs.readFileSync(path).toString('base64')
 return '<img hidden '+(file.includes('ending')?'loading="lazy" ':'')+'id="'+file.split('.')[0]+'" src="'+path+'">'
 }).join('\n')
 fs.writeFileSync(target,'<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#111a28"><title>四境城邦 · 唯一置顶 | '+label+'</title><style>\n'+css+'\n</style></head><body>\n'+html+'\n'+images+'\n<script>\n'+js+'\n</script></body></html>\n')
 console.log('Built',target)
 }
}
