import {practiceParts,practicePage} from './src/muster-build.mjs'
import {printFrames} from './src/print-build.mjs'
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.', import.meta.url)))
fs.writeFileSync('muster.html', practicePage())
const read = name => fs.readFileSync('src/' + name, 'utf8').replace(/^\uFEFF/, '').replaceAll('\r', '')
const assets = fs.readdirSync('assets').filter(t => /^(asset|ending)\d\.webp$/.test(t)).sort()
if (assets.length !== 13) throw Error('13 assets required')
const version = JSON.parse(fs.readFileSync('package.json', 'utf8')).version
fs.mkdirSync('dist', {recursive: true})

// Translate once at build time. Keys can include adjacent JS for dynamic sentences.
// The two lexicons stay separate so a short UI label cannot alter a story line.
function localizer(file) {
  const entries = JSON.parse(read(file))
  const keys = Object.keys(entries).sort((a, b) => b.length - a.length)
  if (!keys.length || keys.includes('')) throw Error('Empty translation key in ' + file)
  const re = new RegExp(keys.map(s => s.replace(/[.*+?^$@{}()|[\]\\]/g, '\\$&')).join('|'), 'g')
  return text => text.replace(re, key => entries[key])
}
const ui = localizer('en-controls.json')
const story = localizer('en-story.json')
const src = read('game.js')
const first = src.indexOf('const portfolios=')
const last = src.indexOf('/* END STORY */')
if (first < 0 || last <= first) throw Error('Story boundaries missing')
const engine = ui(src.slice(0, first)) + story(src.slice(first, last)) + ui(src.slice(last))
function checkEnglish(text, part) {
  const leftovers = text.split('\n').filter(l => /[\u3400-\u9fff]/.test(l) && !l.trim().startsWith('//'))
  if (leftovers.length) throw Error(part + ' contains untranslated text\n' + leftovers.join('\n'))
}
// New episodes carry matched language packs. Inline only the active pack
// into each engine so mobile and offline builds need no extra requests.
function localizedData(name, lang) {
  const data = JSON.parse(read(name+'.json'))
  function validate(a,b,path) {
    if (typeof a === 'string' && typeof b === 'string' && a.trim() && b.trim()) return
    if (!a || !b || typeof a !== 'object' || typeof b !== 'object' ||
        Array.isArray(a)!==Array.isArray(b) || Object.keys(a).length!==Object.keys(b).length)
      throw Error('Missing or mismatched translation '+path)
    for (const k of Object.keys(a)) validate(a[k],b[k],path+'.'+k)
  }
  validate(data.en,data.zh,name)
  return JSON.stringify(data[lang]).replaceAll('<','\\u003c')
}
function buildLanguage(english, mobile, offline) {
  const lang = english ? 'en' : 'zh'
  const translate = english ? ui : text => text
  const js = (english ? engine : src)
    .replace('/* BONDS */', () => translate(read('bonds.js')))
    .replace('/* FERRY */', () => read('ferry-art.js')+'\n'+read('ferry.js')
      .replace('/* TEXT */', () => localizedData('ferry-ui',lang))
      .replace('/* STORY */', () => localizedData('ferry-story',lang)))
    .replace('/* WATCH */', () => [read('post-art.js'),read('watch-art.js'),
      read('watch.js').replace('/* TEXT */', () => localizedData('watch-ui',lang))].join('\n'))
    .replace('/* CAMPAIGN */', () => read('campaign-art.js')+'\n'+read('finale-art.js')+'\n'+read('campaign.js')
      .replace('/* TEXT */', () => localizedData('campaign-ui',lang))
      .replace('/* STORY */', () => localizedData('campaign-tale',lang)))
    .replace('/* ATLAS */', () => ['roads.js','causeways.js','water-art.js','highlands.js'].map(read).join('\n'))
    .replace('/* DRILL */', () => ['formation-shapes.js','formation-assignment.js','positions.js','pennants.js','drill.js']
      .map(file => read(file).replace('/* TEXT */', () => localizedData('drill-ui',lang))).join('\n'))
    .replace('/* PARLEY */', () => read('parley-art.js')+'\n'+read('parley.js')
      .replace('/* TEXT */', () => localizedData('parley-ui',lang))
      .replace('/* TALES */', () => localizedData('parley-tale',lang)))
    .replace('/* CHARTS */', () => read('maps-art.js')+'\n'+read('charts.js')
      .replace('/* TEXT */', () => localizedData('charts-ui',lang)))
    .replace('/* DAILY */', () => read('daybook.js')+'\n'+read('daily-art.js')+'\n'+read('daily.js')
      .replace('/* TEXT */', () => localizedData('daily-ui',lang))
      .replace('/* STORY */', () => localizedData('daily-story',lang)))
    .replace('/* ENGINEERS */', () => ['site.js','works-art.js','engineers.js'].map(read).join('\n')
      .replace('/* DISPLAY */', () => read('works-display.js'))
      .replace('/* TEXT */', () => localizedData('works-ui',lang))
      .replace('/* STORY */', () => localizedData('works-story',lang)))
    .replace('/* DOCTRINES */', () => ['search.js','scout-art.js','doctrines.js'].map(read).join('\n')
      .replace('/* TEXT */', () => localizedData('doctrine-ui',lang))
      .replace('/* NOTES */', () => localizedData('briefs',lang)))
    .replace('/* ACADEMY */', () => read('training-art.js')+'\n'+read('training.js')
      .replace('/* TEXT */', () => localizedData('training-ui',lang)))
    .replace('/* NIGHT MARKET */', () => ['hold-stage.js','ushers.js','stage-art.js','night-market.js','night-finale.js',
      'night-paint.js','night.js'].map(read).join('\n')
      .replace('/* TEXT */', () => localizedData('stage-text',lang))
      .replace('/* STORY */', () => localizedData('stage-story',lang)))
    .replace('/* MOBILE */', () => mobile ? translate(read('mobile8.js')) : '')
    .replace('/* GUIDE */', () => read('guide.js')
      .replace('/* BOOK */', () => localizedData('guide',lang))
      .replace('/* TEXT */', () => localizedData('guide-ui',lang)))
    .replace('/* COURT */', () => read('mode-art.js')+'\n'+read('court.js')
      .replace('/* TEXT */', () => localizedData('court-ui',lang)))
    .replace('/* EDICTS */', () => read('edict-art.js')+'\n'+read('edicts.js')
      .replace('/* TEXT */', () => localizedData('edict-ui',lang))
      .replace('/* STORY */', () => localizedData('edicts',lang)))
    .replace('/* MARCH */', () => ['march-art.js','march-trace.js','march-map.js','march.js'].map(read).join('\n')
      .replace('/* TEXT */', () => localizedData('march-ui',lang)))
    .replace('/* PRINTS */', () => ['print-index.js','prints.js'].map(read).join('\n')
      .replace('/* TEXT */', () => localizedData('prints-ui',lang))
      .replace('/* STORY */', () => localizedData('prints-tales',lang)))
    .replace('/* MUSTER */', () => [mobile?'':[read('glass-plan.js'),read('glass-draw.js')].join('\n'),practiceParts(),read('muster.js')].join('\n')
      .replace('/* YARD TEXT */', () => localizedData('muster-ui',lang))
      .replace('/* YARD VOICES */', () => localizedData('muster-voices',lang)))
    .replace('/* SELECTION LENS */', () => mobile ? ['glass-plan.js','glass-draw.js','glass.js'].map(read).join('\n')
      .replace('/* GLASS TEXT */', () => localizedData('glass-ui',lang)) : '')
    .replace('/* RIVER SCENE */', () => ['river-scene.js','river-life.js','landscape.js','ground-art.js','climate-art.js','biome.js'].map(read).join('\n')
      .replace('/* TERRAIN WORDS */', () => localizedData('terrain-ui',lang)))
    .replace('/* HARBOR */', () => ['harbor-book.js','harbor-focus.js','errand-rule.js','keepsake-art.js','audience.js','reach-art.js','tandem.js','camp-art.js','bridge-watch.js','art-viewer.js','harbor.js'].map(read).join('\n')
      .replace('/* PROMISES */', () => localizedData('errands',lang))
      .replace('/* CAMP STORIES */', () => localizedData('camp-stories',lang))
      .replace('/* RIVERLIGHT */', () => localizedData('riverlight',lang))
      .replace('/* CAMP UI */', () => localizedData('camp-ui',lang))
      .replace('/* TANDEM */', () => localizedData('tandem',lang))
      .replace('/* FIELD MAIL */', () => localizedData('river-notes',lang))
      .replace('/* HARBOR UI */', () => localizedData('harbor-ui',lang))
      .replace('/* HARBOR TALES */', () => '['+[0,1,2,3].map(i=>localizedData('tryst-'+i,lang)).join(',')+']'))
    .replace('/* HOMECOMING */', () => ['restore-rule.js','restore-art.js','restore.js'].map(read).join('\n')
      .replace('/* HOME TEXT */', () => localizedData('restore-ui',lang)))
    .replace('/* LEAGUE */', () => ['league-rule.js','cup-art.js','league.js'].map(read).join('\n')
      .replace('/* LEAGUE LABELS */', () => localizedData('league-ui',lang))
      .replace('/* LEAGUE TALES */', () => localizedData('league-lines',lang)))
    .replace('/* TOWNMAIL */', () => ['town-book.js','paper-courier.js','camp-mail.js'].map(read).join('\n')
      .replace('/* TOWN */', () => localizedData('town-news',lang))
      .replace('/* INBOX */', () => localizedData('mail-ui',lang)))
    .replace('/* APPEAL */', () => ['docket.js','exhibit-art.js','hearing.js'].map(read).join('\n')
      .replace('/* TEXT */', () => localizedData('hearing-ui',lang))
      .replace('/* CASES */', () => localizedData('hear-cases',lang))
      .replace('/* ECHO */', () => localizedData('hear-echo',lang)))
    .replace('/* LAMPS */', () => ['lamp-rule.js','lamp-art.js','lamps.js'].map(read).join('\n')
      .replace('/* TEXT */', () => localizedData('lamp-ui',lang))
      .replace('/* STORY */', () => localizedData('lamp-letters',lang)))
    .replace('/* CITADELS */', () => ['citadel-art.js','citadels.js'].map(read).join('\n')
      .replace('/* TEXT */', () => localizedData('citadel-ui',lang)))
    .replace('/* LOOKOUT */', () => ['approach.js','vane.js','lookout.js'].map(read).join('\n')
      .replace('/* TEXT */', () => localizedData('lookout-ui',lang))
      .replace('/* STORY */', () => localizedData('lookout-letters',lang)))
    .replace('/* HONORS */', () => ['commission.js','banner-art.js','honors.js'].map(read).join('\n')
      .replace('/* TEXT */', () => localizedData('honors-ui',lang))
      .replace('/* STORY */', () => localizedData('honors-tale',lang)))
    .replace('/* ELECTION */', () => ['ballot.js','ballot-art.js','election.js'].map(read).join('\n')
      .replace('/* TEXT */', () => localizedData('election-ui',lang))
      .replace('/* STORY */', () => localizedData('election',lang)))
    .replace('/* EMBERS */', () => ['embers-terrain.js','embers-art.js','embers-finale.js',
      'convoy.js','embers-paint.js','embers.js'].map(read).join('\n')
      .replace('/* TEXT */', () => localizedData('embers-ui',lang))
      .replace('/* STORY */', () => localizedData('embers-tale',lang)))
    .replace('/* CHRONICLE */', () => read('record.js')+'\n'+read('report.js')
      .replace('/* TEXT */', () => localizedData('report-ui',lang)))
    .replace('go.disabled=true;', () =>
      "$('language').onclick=()=>modelWars.switchLanguage(mode==='play')\ngo.disabled=true;")
  new Function(js)
  const other = mobile ? 'desktop' : 'mobile'
  const label = english ? (mobile ? 'Desktop' : 'Mobile') : (mobile ? '电脑版' : '手机版')
  const link = offline ? '' : '<a id="switchEdition" href="'+other+'.html?v='+version+'">'+label+'</a>'
  const button = english
    ? '<button id="language" lang="zh-CN" title="Switch to Chinese">中文</button>'
    : '<button id="language" lang="en" title="切换到英文">EN</button>'
  let markup = read(english ? 'en-layout.html' : 'layout.html').replace('<!-- SWITCH -->', link)
  markup = markup.replace('<article>', () => '<article>'+read('ferry.html')+read('watch.html'))
  const mission = '<div id="missionStack" hidden><button id="mission"><b id="missionTitle"></b><small id="missionText"></small><i id="missionMeter"></i></button><button id="escort" hidden></button></div>'
  markup = markup.replace('<article>', () => '<article>'+mission)
    .replace('<button id="grid">','<button id="campaign" hidden></button><button id="grid">')+read('campaign.html')
  markup = markup.replace('<span id="formation"></span>','<button id="formation" aria-haspopup="dialog" aria-controls="drillPanel"></button><div id="squadBar" hidden><button id="squad0"></button><button id="squad1"></button><button id="squad2"></button></div>')+read('drill.html')+read('parley.html')
  markup = markup.replace('<button id="pan">','<button id="atlasOpen" hidden><canvas id="atlasIcon" width="88" height="88" aria-hidden="true"></canvas><span id="atlasLabel"></span></button><button id="pan">')+read('charts.html')
  markup = markup.replace('<article>', () => '<article><button id="dailyBadge" hidden aria-haspopup="dialog" aria-controls="dailySheet"><svg viewBox="0 0 36 36" aria-hidden="true"><path fill="#e8b55c" stroke="#fff1b9" d="M4 3h26v27q0 3-4 3H7q-3 0-3-3z"/><path fill="#ffe7ac" d="M7 6h20v23H7z"/><path fill="#8c4f27" d="M9 9h16v4H9zm0 7h7v8H9zm9 0h7v2h-7zm0 4h7v2h-7z"/><circle fill="#c7472f" stroke="#ffd58c" cx="26" cy="26" r="8"/><path fill="#ffedab" d="m26 20 1.5 4 4.5.3-3.5 2.9 1.2 4.1-3.7-2.4-3.7 2.4 1.2-4.1-3.5-2.9 4.5-.3z"/></svg><span><b id="dailyLabel"></b><small id="dailyMeter"></small></span></button>')+read('daily.html')+read('works.html')
  markup = markup.replace('</button></section>', '</button><button id="lessonStart" hidden></button></section>'+read('training.html'))
  markup = markup.replace('<article>', '<article><button id="edictOpen" hidden aria-haspopup="dialog" aria-controls="panel"></button>')
  markup = markup.replace('</nav>','<button id="ballotRules" hidden aria-haspopup="dialog"></button><button id="hearOpen" aria-haspopup="dialog" aria-controls="hearing"></button></nav>')
    .replace('<article>','<article><button id="ballotBadge" hidden aria-haspopup="dialog"></button>')
  markup += read('night.html')+read('march.html')+read('report.html')+read('embers.html')+'<dialog id="hearing" aria-labelledby="hearTitle"></dialog><dialog id="cupHall" aria-labelledby="cupTitle"></dialog><dialog id="musterHall"></dialog>'
  markup = markup.replace('</main>', () => read('court.html')+'</main>')
    .replace('<button id="pan">','<button id="courtRoll"></button><button id="pan">')
  if (english) {
    checkEnglish(markup, 'layout')
    checkEnglish(js, mobile ? 'mobile' : 'desktop')
    markup = '<style>\n' + read('en.css') + '\n</style>\n' + markup
  }
  markup += '<dialog id="harbor" tabindex="-1"></dialog>'
  markup = markup.replace('<span id="clock">','<button id="harborEntry" hidden></button><button id="harborCount" hidden></button><span id="clock">')
  markup = markup.replace('<button id="bonds">', button + '<button id="bonds">')
  if (!markup.includes('id="language"')) throw Error('Missing language switch')
  return {
    layout: '<template id="layout-'+lang+'">\n'+markup+'\n</template>',
    game: '<script id="game-'+lang+'">\nif(modelWars.language==="'+lang+'"){\n'+js+'\n}\n</script>'
  }
}
for (const edition of ['Desktop','Mobile']) {
  const mobile = edition === 'Mobile'
  const css = [read('game.css'), read('bonds.css'), mobile ? read('mobile8.css') : '', read('language.css'), read('ferry.css'), read('watch.css'),read('campaign.css'),read('drill.css'),read('parley.css'),read('charts.css'),read('daily.css'),read('works.css'),read('doctrines.css'),read('training.css'),read('night.css'),read('guide.css'),read('court.css'),read('edicts.css'),read('march.css'),read('report.css'),read('embers.css'),read('election.css'),read('honors.css'),read('prints.css'),read('lookout.css'),read('citadel.css'),read('lamps.css'),read('hearing.css'),read('league.css'),read('restore.css'),read('muster.css'),read('poster.css'),read('council.css'),mobile ? read('glass.css') : '',read('harbor.css')].join('\n')
  for (const offline of [true,false]) {
    const target = offline ? 'dist/Pinned-'+edition+'.html' : edition.toLowerCase()+'.html'
    const en = buildLanguage(true, mobile, offline)
    const zh = buildLanguage(false, mobile, offline)
    const images = assets.map(file => {
      let path = 'assets/'+file
      if (offline) path = 'data:image/webp;base64,' + fs.readFileSync(path).toString('base64')
      return '<img hidden '+(file.includes('ending')?'loading="lazy" ':'')+'id="'+file.split('.')[0]+'" src="'+path+'">'
    }).join('\n')
    const preview = offline ? '' : '<meta property="og:image" content="https://kevinyao0901.github.io/Pinned-Realms/Cover.png?v='+version+'">'
    fs.writeFileSync(target, [
      '<!doctype html><html lang="en"><head><meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">',
      '<meta name="theme-color" content="#111a28"><title>Model Wars</title>', preview,
      '<style>\n'+css+'\n</style></head><body class="'+edition.toLowerCase()+'">',
      '<noscript>Enable JavaScript to play Model Wars. 请允许 JavaScript 运行。</noscript>',
      en.layout, zh.layout, images, printFrames(offline), '<script id="locale">\n'+read('locale.js')+'\n</script>',
      offline?'':'<script id="visit-count">\n'+read('play-stats.js')+'\n</script>',
      en.game, zh.game, '</body></html>\n'
    ].join('\n'))
    console.log('Built',target)
  }
}
