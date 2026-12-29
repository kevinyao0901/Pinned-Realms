import {readFileSync,existsSync} from 'node:fs'

// Keep artwork inert on the main menu. The web edition requests an unlocked
// picture when it is viewed. Offline exports carry the eight WebPs only once.
export function printFrames(inline) {
  const cards=Array.from({length:8},(_,n)=>{
    const name='assets/vote'+n
    const ext=existsSync(new URL('../'+name+'.webp',import.meta.url))?'webp':'png'
    const path=name+'.'+ext
    const file=new URL('../'+path,import.meta.url)
    const src=existsSync(file)?(inline?'data:image/'+ext+';base64,'+readFileSync(file).toString('base64'):path):''
    if(!src)console.warn('No artwork at '+path+', using the inscription only')
    return '<span data-print="'+n+'" data-src="'+src+'"></span>'
  })
  return '<template id="printSources">'+cards.join('')+'</template>'
}
