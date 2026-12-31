const times=s=>s.match(/\b(?:[01]\d|2[0-3]):[0-5]\d\b/g)||[]
const words=s=>new Set(s.toLowerCase().replace(/\d+:\d+/g,'clock').match(/[a-z']+/g)||[])
function predict(chat,exclude){
 const slots=[...new Set(times(chat))],last=times(chat).at(-1)||'NONE'
 const tokens=words(chat.split('\n').at(-1).split('·').at(-1))
 let best=0,example='',guess=last
 for(const c of cases){
  if(c===exclude)continue
  for(const [msg,label] of c.slice(3)){
   const terms=words(msg.split('·')[1]),score=[...terms].filter(w=>tokens.has(w)).length/Math.sqrt(tokens.size*terms.size)
   if(score>best){
    best=score;example=msg
    const order=[...new Set(times([...c[2],msg].join(' ')))]
    guess=label==='NONE'?'NONE':slots[order.indexOf(label)]||last
   }
  }
 }
 return {last,guess,example}
}
const test=cases.filter(c=>c[0]==='test')
const rows=test.map(c=>c.slice(3).map(([m,y])=>({...predict([...c[2],m].join('\n'),c),y})))
function score(k){return [rows.flat().filter(r=>r[k]===r.y).length,rows.filter(pair=>pair.every(r=>r[k]===r.y)).length]}

// The run alternated plain and guided for each chat, in pairs.json order.
rows.flat().forEach((row, index) => {
  row.plain = benchmark.answers[index * 2]
  row.guided = benchmark.answers[index * 2 + 1]
})
