const el=id=>document.getElementById(id),fmt=x=>x==='NONE'?'Neither':x
let i=0,v=0
function render(){
 const c=cases[i],lines=[...c[2],c[3+v][0]],s=lines.join('\n'),ans=c[3+v][1]
 el('case').textContent=(i<3?'PRACTICE '+(i+1)+' / 3':'TEST '+(i-2)+' / 12')
 el('question').innerHTML=i?'What time is <em>confirmed?</em>':'Are we meeting<br>at <em>7 or 8?</em>'
 el('event').textContent=c[1];el('version').textContent='ENDING '+(v?'B':'A')
 el('chat').innerHTML=lines.map((l,j)=>{const [who,msg]=l.split(' · ');return '<div class="msg '+(j===lines.length-1?'last':who===lines[0].split(' · ')[0]?'':'other')+'"><b>'+who+'</b>'+msg+'</div>'}).join('')
 el('reply').hidden=true;el('choices').replaceChildren()
 for(const x of [...new Set(times(s)),'NONE']){
 const b=document.createElement('button');b.textContent=fmt(x)
 b.onclick=()=>{
 for(const t of el('choices').children)t.setAttribute('aria-pressed',String(t===b))
 const r=predict(s,c)
 el('reply').hidden=false
 el('reply').textContent=(x===ans?'Correct. ':'Answer — '+fmt(ans)+'. ')+(!i?(v?'Maya confirmed the change. ':'A promise to call leaves the original booking in place. '):'')+'Last time — '+fmt(r.last)+'. Wording match — '+fmt(r.guess)+'.'
 if(i>=3){
   const saved=rows[i-3][v]
   el('reply').textContent+=' Recorded Qwen guesses — plain '+fmt(saved.plain)+', guided '+fmt(saved.guided)+'.'
 }
 }
 el('choices').append(b)
 }
 el('next').textContent=i===14?'Back to dinner':'Next conversation'
}
el('flip').onclick=()=>{v=1-v;render()}
el('next').onclick=()=>{i=(i+1)%15;v=0;render();el('play').scrollIntoView()}
for(const [k,name] of [['last','Last time mentioned'],['guess','Closest wording'],['plain','Qwen · plain'],['guided','Qwen · guided']]){
 const [n,p]=score(k);el('stats').innerHTML+='<tr><td>'+name+'</td><td>'+n+' / 24</td><td>'+p+' / 12</td></tr>'
}
test.forEach((c,j)=>{
 const b=document.createElement('button');b.className='link';b.textContent=c[1]
 b.onclick=()=>{i=j+3;v=0;render();el('play').scrollIntoView()}
 el('audit').append(b)
 rows[j].forEach((r,t)=>{const line=document.createElement('div');line.textContent=(t?'B':'A')+' · Answer '+fmt(r.y)+' · Last '+fmt(r.last)+' · Match '+fmt(r.guess)+' · Plain '+fmt(r.plain)+' · Guided '+fmt(r.guided);el('audit').append(line)})
})
el('draft').value=[...cases[0][2],cases[0][3][0]].join('\n')
el('draft').oninput=()=>el('out').textContent=''
el('run').onclick=()=>{
 const s=el('draft').value.trim(),r=predict(s,cases.find(c=>s.startsWith(c[2].join('\n'))))
 el('out').textContent=times(s).length?'Last time mentioned — '+fmt(r.last)+'\nClosest wording — '+fmt(r.guess)+'\n'+(r.example?'Closest example: '+r.example:'No overlap. Used the last time.')+'\nThese are guesses. Check the original conversation.':'Include a time like 18:30.'
}
render()

const measurements = [
  {
    "model": "qwen2.5:1.5b",
    "mode": "plain",
    "group": "full",
    "correct": 53,
    "total": 96,
    "pairs": 5,
    "none": 0,
    "missed": 0,
    "invalid": 0,
    "ms": 527.6
  },
  {
    "model": "qwen2.5:1.5b",
    "mode": "plain",
    "group": "new",
    "correct": 38,
    "total": 72,
    "pairs": 2,
    "none": 0,
    "missed": 0,
    "invalid": 0,
    "ms": 533.5
  },
  {
    "model": "qwen2.5:1.5b",
    "mode": "guided",
    "group": "full",
    "correct": 57,
    "total": 96,
    "pairs": 9,
    "none": 0,
    "missed": 0,
    "invalid": 0,
    "ms": 697.0
  },
  {
    "model": "qwen2.5:1.5b",
    "mode": "guided",
    "group": "new",
    "correct": 40,
    "total": 72,
    "pairs": 4,
    "none": 0,
    "missed": 0,
    "invalid": 0,
    "ms": 693.0
  },
  {
    "model": "llama3.2:3b",
    "mode": "plain",
    "group": "full",
    "correct": 47,
    "total": 96,
    "pairs": 13,
    "none": 17,
    "missed": 2,
    "invalid": 27,
    "ms": 1182.0
  },
  {
    "model": "llama3.2:3b",
    "mode": "plain",
    "group": "new",
    "correct": 38,
    "total": 72,
    "pairs": 12,
    "none": 14,
    "missed": 1,
    "invalid": 16,
    "ms": 1179.8
  },
  {
    "model": "llama3.2:3b",
    "mode": "guided",
    "group": "full",
    "correct": 64,
    "total": 96,
    "pairs": 24,
    "none": 27,
    "missed": 9,
    "invalid": 12,
    "ms": 1882.7
  },
  {
    "model": "llama3.2:3b",
    "mode": "guided",
    "group": "new",
    "correct": 48,
    "total": 72,
    "pairs": 18,
    "none": 23,
    "missed": 6,
    "invalid": 8,
    "ms": 1870.8
  },
  {
    "model": "gemma2:2b",
    "mode": "plain",
    "group": "full",
    "correct": 71,
    "total": 96,
    "pairs": 26,
    "none": 24,
    "missed": 7,
    "invalid": 4,
    "ms": 1754.8
  },
  {
    "model": "gemma2:2b",
    "mode": "plain",
    "group": "new",
    "correct": 50,
    "total": 72,
    "pairs": 17,
    "none": 21,
    "missed": 6,
    "invalid": 3,
    "ms": 1752.3
  },
  {
    "model": "gemma2:2b",
    "mode": "guided",
    "group": "full",
    "correct": 76,
    "total": 96,
    "pairs": 29,
    "none": 26,
    "missed": 2,
    "invalid": 2,
    "ms": 2127.2
  },
  {
    "model": "gemma2:2b",
    "mode": "guided",
    "group": "new",
    "correct": 57,
    "total": 72,
    "pairs": 22,
    "none": 23,
    "missed": 1,
    "invalid": 1,
    "ms": 2120.3
  }
]
function showScores(group) {
  const subset = measurements.filter(r => r.group === group)
  const n = subset[0].total
  const empty = n === 96 ? 32 : 28
  el('matrix6').replaceChildren()
  for (const r of subset) {
    const row = el('matrix6').insertRow()
    for (const value of [r.model + ' · ' + r.mode, r.correct+'/'+n,
      r.pairs+'/'+(n/2), r.none+'/'+empty, Math.round(r.ms)+' ms']) {
      row.insertCell().textContent = value
    }
  }
  el('all6').setAttribute('aria-pressed', String(n === 96))
  el('new6').setAttribute('aria-pressed', String(n === 72))
  const best = subset.reduce((a,b) => a.correct >= b.correct ? a : b)
  el('note6').textContent = best.model+' ('+best.mode+') scored '+(100*best.correct/n).toFixed(1)+'% overall. It correctly returned NONE in '+best.none+' of '+empty+' unconfirmed chats and returned NONE for '+best.missed+(best.missed===1?' confirmed plan.':' confirmed plans.')
}
el('all6').onclick = () => showScores('full')
el('new6').onclick = () => showScores('new')
showScores('full')
