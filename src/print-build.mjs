import {readFileSync,existsSync} from 'node:fs'

// Keep artwork inert on the main menu. The web edition requests an unlocked
// picture when it is viewed. Offline exports carry the available illustrations only once.
export function printFrames(inline) {
  function render(prefix,n,attribute){
    const name='assets/'+prefix+n
    const ext=existsSync(new URL('../'+name+'.webp',import.meta.url))?'webp':'png'
    const path=name+'.'+ext
    const file=new URL('../'+path,import.meta.url)
    const src=existsSync(file)?(inline?'data:image/'+ext+';base64,'+readFileSync(file).toString('base64'):path):''
    if(!src)console.warn('No artwork at '+path+', using fallback art or text')
    return '<span data-'+attribute+'="'+n+'" data-src="'+src+'"></span>'
  }
  const cards=Array.from({length:8},(_,n)=>render('vote',n,'print'))
  const seats=Array.from({length:4},(_,n)=>render('citadel',n,'city'))
  return '<template id="printSources">'+cards.concat(seats,render('hall',0,'hall'),render('cup',0,'cup'),render('gate',0,'gate'),Array.from({length:16},(_,i)=>render('tryst',i,'tryst'))).join('')+'</template>'
}
