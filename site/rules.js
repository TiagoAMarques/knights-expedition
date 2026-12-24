const home = 35 // D4
function moves(i) {
  return Array.from({length:64}, (_,j)=>j).filter(j=>
    Math.abs((i%8-j%8)*(Math.floor(i/8)-Math.floor(j/8)))===2)
}
function fresh() {
  const tiles = ['Sun banner','Rose banner','Sea banner',
    ...Array(10).fill('Fireflies'), ...Array(10).fill('Watchtower'),
    ...Array(7).fill('Fox'), ...Array(33).fill('Pines')]
  for(let i=tiles.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[tiles[i],tiles[j]]=[tiles[j],tiles[i]]
  }
  tiles.splice(home,0,'Castle')
  return {tiles,pos:home,seen:[home],light:48,turn:0,log:''}
}
function targets(s){
  const flags=s.tiles.flatMap((t,i)=>t.endsWith('banner')&&!s.seen.includes(i)?[i]:[])
  return flags.length?flags:[home]
}
function route(s){
  const goals=targets(s), queue=[[s.pos]], visited=new Set([s.pos])
  for(const path of queue){
    const i=path.at(-1)
    if(goals.includes(i))return path
    for(const j of moves(i)){
      if(!visited.has(j)){
        visited.add(j)
        queue.push([...path,j])
      }
    }
  }
}
function count(s){return s.seen.filter(i=>s.tiles[i].endsWith('banner')).length}
function won(s){return count(s)===3 && s.pos===home}
function clue(s,extra=false){
  const path=route(s), goal=path.at(-1)
  if(goal===home)return path.length===2?'The castle is one jump away.':'The shortest route home takes '+(path.length-1)+' jumps.'
  const x=goal%8, y=Math.floor(goal/8)
  const horizontal=Math.abs(x-s.pos%8)>Math.abs(y-Math.floor(s.pos/8))
  const half=horizontal?(x<4?'left':'right'):(y<4?'top':'bottom')
  const shade=(x+y)%2?'darker':'lighter'
  return 'A banner lies in the '+half+' half of the board.'+
    (extra?' Look on a '+shade+' square.':'')
}
function land(s,i){
  if(won(s)||!moves(s.pos).includes(i))throw Error('Illegal move')
  delete s.clue
  s.pos=i
  s.turn++
  s.light=Math.max(0,s.light-1)
  if(s.seen.includes(i))return won(s)?'Victory':'Return'
  s.seen.push(i)
  const t=s.tiles[i]
  if(t==='Fireflies')s.light+=4

  return t
}
if(typeof module!=='undefined')module.exports={moves,fresh,route,land,won,count,clue}
