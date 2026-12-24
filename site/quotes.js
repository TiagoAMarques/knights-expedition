// Short English excerpts. Jujutsu Kaisen translations vary by edition.
const sources=['Jujutsu Kaisen','Noam Chomsky']
const quotes=[
  // Gege Akutami, Jujutsu Kaisen and Jujutsu Kaisen 0
  // https://nahidwin.com/
  ['Nah, I’d win.', 'Satoru Gojo'],
  // https://www.goodreads.com/quotes/11881951-but-you-know-this-was-actually-fun-while-it-lasted
  ['Stand proud. You’re strong.', 'Ryomen Sukuna'],
  // https://nerz.jp/2023/03/06/learn-japanese-from-famous-anime-quotes-jujutsu-kaisen-vol-3-2
  ['There’s nothing wrong with not being able to forgive others.', 'Tsumiki Fushiguro'],
  ['Let’s see how patient you are.', 'Nobara Kugisaki'],
  ['How rude, this is pure love.', 'Yuta Okkotsu'],
  // https://www.sideshow.com/blog/best-jujutsu-kaisen-quotes-seasons-1-and-2
  ['What are you smiling about?', 'Megumi Fushiguro'],
  ['I’m living by the same standards as the people I hate.', 'Yuko Ozawa'],
  ['Tuna and mayo.', 'Toge Inumaki'],
  // https://www.crunchyroll.com/ko/news/features/2023/12/21/how-nobara-kugisaki-inspires-me
  ['I love myself when I’m pretty and all dressed up, and I love myself when I’m being strong.', 'Nobara Kugisaki'],
  // https://lusterofbooks.com/2023/05/19/jujutsu-kaisen-by-gege-akutami-cursed-child-arc-review/
  ['I want to have a connection with someone.', 'Yuta Okkotsu'],
  // https://chomsky.info/199702__/
  ['If you assume that there’s no hope, you guarantee there will be no hope.'],
  ['We don’t know much about human beings.'],
  // https://chomsky.info/architecture01/
  ['That is a wrong way to think about things.'],
  ['But basic ideas can be made accessible to people quite readily.'],
  // https://chomsky.info/commongood01/
  ['You liberate yourself through participation with others …'],
  ['What kind of freedom is there inside a corporation?'],
  // https://chomsky.info/why-i-choose-optimism-over-despair/
  ['We have two choices.'],
  ['Or we can be optimistic, grasp the opportunities that surely exist and maybe help make the world a better place.'],
  // https://chomsky.info/19990401/
  ['It is the responsibility of intellectuals to speak the truth and expose lies.'],
  // https://chomsky.info/1999____/
  ['The same as the responsibility of other people: act like a decent human being.']
]
function drawQuote(book,i){
  if(book.cards[i])return book.cards[i]
  if(!book.deck.length){
    book.deck=quotes.map((_,j)=>j)
    for(let k=book.deck.length-1;k>0;k--){
      const j=Math.floor(Math.random()*(k+1))
      ;[book.deck[k],book.deck[j]]=[book.deck[j],book.deck[k]]
    }
    if(book.deck.at(-1)===book.last)book.deck.reverse()
  }
  book.last=book.deck.pop()
  const [line,speaker]=quotes[book.last]
  return book.cards[i]={line,speaker,source:speaker?0:1}
}
if(typeof module!=='undefined')module.exports={drawQuote,quotes}
