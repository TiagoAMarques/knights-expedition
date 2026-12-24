const assert=require('node:assert/strict')
const {fresh,route,land,won,moves,count,mark}=require('./site/rules')
assert.equal(moves(12).length,8)
for(let n=0;n<1000;n++){
  const s=fresh()
  assert.throws(()=>land(s,13))
  while(!won(s)){
    const dest=route(s)[1]
    const dx=Math.abs(dest%5-s.pos%5),dy=Math.abs(Math.floor(dest/5)-Math.floor(s.pos/5))
    assert.equal(dx*dx+dy*dy,5)
    if(land(s,dest)==='Fox')mark(s,2)
    assert(s.turn<=16)
  }
  assert.equal(count(s),3)
  assert.equal(s.pos,12)
}
const s=fresh()
for(let i=0;i<36;i++)land(s,i%2?12:1)
assert.equal(s.light,0)
assert.equal(s.seen.length,2)
console.log('1,000 maps solved. Revisits and moonlight passed.')
