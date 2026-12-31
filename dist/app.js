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
