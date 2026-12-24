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
  return {tiles,pos:home,seen:[home],marked:[],light:48,turn:0,log:''}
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
function mark(s,n){
  const found=targets(s).filter(i=>i!==home&&!s.marked.includes(i)).slice(0,n)
  s.marked.push(...found)
  return found.length
}
function land(s,i){
  if(won(s)||!moves(s.pos).includes(i))throw Error('Illegal move')
  s.pos=i
  s.turn++
  s.light=Math.max(0,s.light-1)
  if(s.seen.includes(i))return won(s)?'Victory':'Return'
  s.seen.push(i)
  const t=s.tiles[i]
  if(t==='Fireflies')s.light+=4
  if(t==='Watchtower')mark(s,1)
  return t
}
if(typeof module!=='undefined')module.exports={moves,fresh,route,land,won,count,mark}
