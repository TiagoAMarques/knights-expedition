const el=id=>document.getElementById(id)
const popup=document.querySelector('dialog')
const coord=i=>'ABCDEFGH'[i%8]+(8-Math.floor(i/8))
const icons={'Sun banner':'☀','Rose banner':'✿','Sea banner':'≋',Pines:'♠',Fireflies:'✧',Watchtower:'♜',Fox:'◆',Castle:'♜'}
const banners=Object.keys(icons).slice(0,3)
const newBook=()=>({cards:{},deck:[]})
let state=fresh(), historyStack=[], book=newBook(), player
try{
  const saved=JSON.parse(localStorage.getItem('expedition8x8'))
  if(saved)[state,historyStack,book=newBook(),player]=saved
}catch{}
function save(position=state,history=historyStack){
  try{localStorage.setItem('expedition8x8',JSON.stringify([position,history,book,player]))}catch{}
}
function show(title,message,actions,icon='✦'){
  popup.classList.toggle('quiz',title==='Who said it?')
  popup.innerHTML='<span class="seal">'+icon+'</span><h2 id="heading">'+title+'</h2><div class="message">'+message+'</div>'
  for(const [label,action] of actions){
    const button=document.createElement('button')
    button.textContent=label
    button.onclick=()=>{popup.close();action?.()}
    popup.append(button)
  }
  popup.showModal()
}
popup.oncancel=e=>e.preventDefault()
function render(){
  const suggested=state.tip??-1, s=state, board=el('board'), legal=won(s)?[]:moves(s.pos)
  board.replaceChildren()
  s.tiles.forEach((t,i)=>{
    const b=document.createElement('button')
    const here=i===s.pos, known=s.seen.includes(i), marked=!known&&s.marked.includes(i)
    const name=known?t:marked?'Banner':'Hidden'
    b.className=[(i+Math.floor(i/8))%2?'dark':'',here?'here':'',known?'known':'',marked?'marked':'',suggested===i?'hint':''].join(' ')
    b.disabled=!legal.includes(i)
    b.setAttribute('aria-label',coord(i)+' '+(here?'Knight on ':'')+name)
    b.innerHTML='<sup>'+coord(i)+'</sup><span>'+(here?'♞':marked?'⚑':known?icons[t]:'✦')+'</span>'+
      '<small>'+(here&&i!==home?'Knight':known?t.replace(' banner','').replace('Watchtower','Tower').replace('Fireflies','Lights'):marked?'Banner':b.disabled?'':'Move')+'</small>'
    b.onclick=()=>play(i)
    board.append(b)
  })
  el('flags').innerHTML=banners.map(t=>'<i class="'+(s.seen.includes(s.tiles.indexOf(t))?'found':'')+'">'+icons[t]+'</i>').join('')+' '+count(s)+'/3'
  el('light').textContent=s.light?s.light+' moves':'Moonlight'
  el('journal').innerHTML='<small>Move '+s.turn+' &nbsp; ✦ &nbsp; '+coord(s.pos)+'</small><h2>'+
    (won(s)?'Home together':count(s)===3?'Return to D4':s.turn?'Choose your next move':'The journey begins')+
    '</h2><p>'+(s.log||'Find the three lost banners and return to the castle at D4.')+'</p>'+
    (won(s)?'':'<b>'+(suggested>=0?'Follow the arrow to '+coord(suggested)+'.':'Choose a gold tile to jump.')+'</b>')
  if(player){
    const tag=document.createElement('div')
    tag.className='identity'
    tag.textContent=player.mode+' · '+player.name
    el('journal').prepend(tag)
  }
  el('undo').disabled=won(s)||!historyStack.length
}
function undo(){
  state=historyStack.pop()
  render()
  save()
}
function play(i){
  historyStack.push(JSON.parse(JSON.stringify(state)))
  if(historyStack.length>50)historyStack.shift()
  const t=land(state,i)
  render()
  if(t==='Victory'||t==='Return')return reveal(i,t)
  const card=drawQuote(book,i)
  if(card.correct!==undefined)return reveal(i,t,card)
  show('Who said it?', '“'+card.line+'”',[
    ...sources.map((label,j)=>[label,()=>{
      card.correct=j===card.source
      reveal(i,t,card)
    }]),
    ['Undo move',undo]
  ],coord(i))
}
function reveal(i,t,card){
  const s=state
  if(card?.correct){
    s.tip=route(s)[1]
    if(t==='Watchtower')mark(s,1)
  }
  const marked=s.marked.filter(j=>!s.seen.includes(j)).map(coord)
  const messages={
    Pines:'The wind stirs the pines. No banner here.',
    Fireflies:'Fireflies fill your lantern. You gain four moves of light.',
    Watchtower:!card?.correct?'Clouds hide the view from the tower.':marked.length?'Banner flags mark '+marked.join(', ')+'. Jump there to collect them.':'All three banners are yours. Head home!',
    Return:i===home?'Back at the castle. Keep looking for the missing banners.':'You know this path. This card has already been used.',
    Victory:'All three banners fly over the castle again. You made it in '+s.turn+' moves'+(s.light?' with light to spare!':' under the moon!'),
    Fox:'A fox offers a trade. Mark up to two hidden banners for two moves of light, or gain two moves of light.'
  }
  s.log=messages[t]||'You found the '+t+'! '+(count(s)===3?'Bring all three home to D4.':count(s)+' of 3 collected.')
  render()
  const finish=()=>{render();save()}
  const actions=[]
  if(t==='Fox'){
    if(card?.correct&&s.light>=2&&targets(s).some(j=>j!==home&&!s.marked.includes(j))){
      actions.push(['Mark banners (−2)',()=>{
        s.light-=2
        s.log='The fox marked '+mark(s,2)+' new banner sites on your map.'
        finish()
      }])
    }else s.log='The fox leads you to a cache of lantern oil.'
    actions.push(['Take oil (+2)',()=>{s.light+=2;s.log='The fox gave you two extra moves of light.';finish()}])
  }else{
    actions.push([won(s)?'View the map':'Continue',finish])
  }
  if(won(s)){
    recordWin()
    actions.unshift(['Leaderboard',()=>leaderboard()],['New game',()=>startBox()])
  }else actions.push(['Undo move',undo])
  const answer=card?(card.speaker?card.speaker+' · '+sources[0]:sources[1]):''
  const result=card?'<b>'+(card.correct?'Correct!':'Not quite.')+' '+answer+'</b><br>'+
    (card.correct?'Tip: jump to '+coord(s.tip)+' toward '+(count(s)===3?'the castle':'a banner')+'.':'No tip this time.')+'<br><br>':''
  // Keep the previous position until a fox trade is settled.
  if(t==='Fox'){
    save(historyStack.at(-1),historyStack.slice(0,-1))
  }else save()
  show(won(s)?'Welcome home!':t==='Return'?s.tiles[i]+' · '+coord(i):t+' · '+coord(i),
    result+s.log+(!s.light&&!won(s)?' You can keep playing by moonlight.':''),actions,icons[t]||'✦')
}

el('undo').onclick=undo
el('reset').onclick=()=>startBox()
el('scores').onclick=()=>leaderboard()
el('help').onclick=()=>show('How to play','Take turns choosing a gold tile together. The knight jumps two squares across and one up or down, or two up or down and one across.<br><br>Collect three banners, then jump back to D4. You can revisit tiles, but rewards work only once. On each new card, guess whether the quote comes from Jujutsu Kaisen or Noam Chomsky. A correct answer earns an arrow toward a banner or home. A miss costs nothing extra. Each card gets one guess.<br><br>Each jump costs one light. Try to get home before it runs out, or keep going by moonlight. Take as long as you like.',[['Back to map']],'♞')
render()
welcome()
document.addEventListener('click',event=>{
  if(event.target.closest('a.gift')){
    event.preventDefault()
    el('christmas').showModal()
  }
})
function openDedication(){
  if(location.hash==='#christmas'){
    el('christmas').showModal()
    history.replaceState(null,'',location.href.split('#')[0])
  }
}
openDedication()
window.addEventListener('hashchange',()=>{
  openDedication()
  if(location.hash.startsWith('#scores=')){
    if(popup.open)popup.close()
    welcome()
  }
})
