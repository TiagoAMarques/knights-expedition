const assert=require('node:assert/strict')
const {best,pack,unpack}=require('./site/scores')
const solo={name:'Luz ♞',mode:'Solo',moves:14,right:6,total:10}
const team={...solo,mode:'Team',right:5,total:7}
const entries=best([solo,team,{...solo,name:'LUZ ♞',moves:16},{...solo,moves:1}])
assert.deepEqual(entries,[team,solo])
assert.deepEqual(unpack(pack(entries)),entries)
assert.deepEqual(best([...entries,...entries]),entries)
assert.throws(()=>unpack('bad-link'))
const {drawQuote,quotes}=require('./site/quotes')
const book={cards:{},deck:[]}
const cards=Array.from({length:63},(_,i)=>drawQuote(book,i))
for(const start of [0,20,40]){
  const round=cards.slice(start,start+quotes.length)
  assert.equal(new Set(round.map(c=>c.line)).size,20)
  assert.equal(round.filter(c=>c.source===1).length,10)
  if(start)assert.notEqual(round[0].line,cards[start-1].line)
}
cards[0].correct=false
assert.equal(drawQuote(book,0).correct,false)
const {fresh,route,land,won,moves,count,clue}=require('./site/rules')
assert.equal(moves(35).length,8)
assert.deepEqual(moves(0),[10,17])
assert.deepEqual(moves(63),[46,53])
assert.equal(Array.from({length:64},(_,i)=>moves(i).length).reduce((a,b)=>a+b),336)
for(let n=0;n<1000;n++){
  const s=fresh()
  assert.equal(s.tiles.length,64)
  assert.equal(s.tiles[35],'Castle')
  assert.throws(()=>land(s,36))
  while(!won(s)){
    const dest=route(s)[1]
    const dx=Math.abs(dest%8-s.pos%8),dy=Math.abs(Math.floor(dest/8)-Math.floor(s.pos/8))
    assert.equal(dx*dx+dy*dy,5)
    const goal=route(s).at(-1)
    if(goal!==35){
      const half=clue(s).split(' ')[5]
      assert([goal%8<4?'left':'right',goal<32?'top':'bottom'].includes(half))
      assert(clue(s,true).includes((goal%8+Math.floor(goal/8))%2?'darker':'lighter'))
      assert(!/[A-H][1-8]/.test(clue(s,true)))
    }
    s.clue=clue(s)
    land(s,dest)
    assert.equal(s.clue,undefined)
    assert(s.turn<=24)
  }
  assert.equal(count(s),3)
  assert.equal(s.pos,35)
}
const s=fresh()
for(let i=0;i<60;i++)land(s,i%2?35:18)
assert.equal(s.light,0)
assert.equal(s.seen.length,2)
console.log('1,000 maps solved. Revisits and moonlight passed.')
