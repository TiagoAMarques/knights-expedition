const scoreKey='knightScores1'
function cleanName(value){
  return typeof value==='string'?value.normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,'').trim().replace(/\s+/g,' ').slice(0,24):''
}
function compare(a,b){
  return a.moves-b.moves || b.right*(a.total||1)-a.right*(b.total||1)
}
function best(rows){
  const winners=new Map()
  for(const row of rows){
    if(!row)continue
    const {mode,moves,right,total}=row, name=cleanName(row.name)
    if(!name||!['Solo','Team'].includes(mode)||![moves,right,total].every(Number.isSafeInteger)||
       moves<4||moves%2||moves>999999||right<0||right>total||total>63)continue
    const key=mode+' '+name.toLowerCase(), score={name,mode,moves,right,total}
    if(!winners.has(key)||compare(score,winners.get(key))<0)winners.set(key,score)
  }
  return [...winners.values()].sort(compare)
}
function pack(rows){
  const data=rows.map(r=>[r.name,r.mode==='Solo'?0:1,r.moves,r.right,r.total])
  return encodeURIComponent(JSON.stringify(data))
}
function unpack(value){
  if(value.length>100000)throw Error()
  const data=JSON.parse(decodeURIComponent(value))
  if(!Array.isArray(data)||!data.length)throw Error()
  const rows=data.map(([name,m,moves,right,total])=>({name,mode:['Solo','Team'][m],moves,right,total}))
  if(rows.some(r=>!best([r]).length))throw Error()
  return best(rows)
}
let scores=[],memoryOnly=false
try{scores=best(JSON.parse(localStorage.getItem(scoreKey)||'[]'))}catch{}
function merge(rows){
  scores=best([...scores,...rows])
  try{localStorage.setItem(scoreKey,JSON.stringify(scores))}catch{memoryOnly=true}
}
function recordWin(){
  const answers=Object.values(book.cards).filter(c=>typeof c.correct==='boolean')
  merge([{...player,moves:state.turn,right:answers.filter(c=>c.correct).length,total:answers.length}])
}
function startBox(opening=false){
  const active=state.turn>0&&!won(state)
  const actions=[]
  if(active&&player)actions.push(['Resume game',()=>render()])
  if(active&&!player)actions.push(['Continue saved map',()=>begin(false)])
  actions.push([active?'Replace map and start':'Start expedition',()=>begin(true)],
    ['Leaderboard',()=>leaderboard(()=>startBox(opening))])
  if(!opening&&(!active||!player))actions.push(['Back to map'])
  show('Who’s playing?',`<div class="modes"><button aria-pressed="true">Solo</button><button aria-pressed="false">Team</button></div>
    <label for="nickname">Player or team nickname</label>
    <input id="nickname" autocomplete="off" maxlength="24" dir="auto">
    <button id="randomName">Suggest a name</button>
    <div class="note">Use a nickname you’re happy to share. ${active?'Starting over replaces your saved map.':'Play alone or decide each move together.'}</div>`,actions,'♞')
  const input=el('nickname'), modes=[...popup.querySelectorAll('.modes button')]
  popup.append(document.querySelector('aside .gift').cloneNode(true))
  let mode=player?.mode||'Solo'
  function suggest(){
    const pick=list=>list[Math.floor(Math.random()*list.length)]
    input.value=pick(['Amber','Silver','Daring','Moonlit','Scarlet','Golden','Swift','Royal'])+' '+pick(['Owl','Knight','Rook','Falcon','Wolf','Star','Raven','Dragon'])+(mode==='Team'?'s':'')
    input.value=input.value.replace('Wolfs','Wolves')
  }
  function select(m){
    mode=m
    modes.forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===m)))
  }
  modes.forEach(b=>b.onclick=()=>{
    const generated=input.value===lastSuggestion
    select(b.textContent)
    if(generated)randomize()
  })
  let lastSuggestion
  function randomize(){suggest();lastSuggestion=input.value}
  select(mode)
  if(player)input.value=player.name
  else randomize()
  el('randomName').onclick=randomize
  input.onclick=()=>input.select()
  if(active&&player)popup.querySelector(':scope > button').textContent='Resume · '+player.name+' · Move '+state.turn
  function begin(reset){
    if(!cleanName(input.value))suggest()
    player={mode,name:cleanName(input.value)}
    if(reset){state=fresh();historyStack=[];book=newBook()}
    render()
    save()
  }
}
function leaderboard(back,notice=''){
  const actions=[[back?'Back to start':'Back to map',back]]
  if(!back)actions.push(['New game',()=>startBox()])
  show('Leaderboard','',actions,'♛')
  const panel=popup.querySelector('.message')
  panel.outerHTML=`<section id="ranking">
    <div id="notice" role="status"></div>
    <div class="note">Best finish per nickname and mode. Fewest moves wins. Higher quote accuracy breaks ties.</div>
    <div class="results"><table><thead><tr><th>#</th><th>Player or team</th><th>Moves</th><th>Quotes</th></tr></thead><tbody></tbody></table></div>
    <div id="share"></div></section>`
  el('notice').textContent=notice+(memoryOnly?' Storage unavailable. Copy a link before leaving.':'')
  if(!scores.length){
    popup.querySelector('.results').textContent='Bring all three banners home to earn the first score.'
    return
  }
  let rank=0
  scores.forEach((s,i)=>{
    if(!i||compare(scores[i-1],s))rank=i+1
    const tr=popup.querySelector('tbody').insertRow()
    for(const text of [rank,s.name,s.moves,s.total?s.right+'/'+s.total:'—'])tr.insertCell().textContent=text
    const mode=document.createElement('span')
    mode.textContent=s.mode
    tr.cells[1].append(mode)
  })
  el('share').innerHTML=`<button id="copy">Copy leaderboard link</button>
    <div class="note">Anyone with the link can see these nicknames and scores. Send a new link after playing to share updates.</div>
    <div role="status" id="copied"></div>`
  el('copy').onclick=async()=>{
    const url=(location.protocol==='file:'?'https://tiagoamarques.github.io/knights-expedition/':location.href.split('#')[0])+'#scores='+pack(scores)
    const result=el('copied')
    try{
      await navigator.clipboard.writeText(url)
      result.textContent='Link copied. Share it with your group.'
    }catch{
      result.innerHTML='<label>Copy this link<input readonly></label>'
      const field=result.querySelector('input')
      field.value=url
      field.select()
    }
  }
}
function welcome(){
  if(!location.hash.startsWith('#scores='))return startBox(true)
  let message
  try{
    const rows=unpack(location.hash.slice(8))
    merge(rows)
    message='Shared results combined with your best scores.'
  }catch{message='This score link is incomplete. Ask for a new copy.'}
  try{history.replaceState(null,'',location.href.split('#')[0])}catch{}
  leaderboard(()=>startBox(true),message)
}
if(typeof module!=='undefined')module.exports={best,pack,unpack,compare}
