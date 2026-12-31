{
  const names = {'qwen2.5:1.5b':'Qwen 1.5B','llama3.2:3b':'Llama 3B','gemma2:2b':'Gemma 2B'}
  const models = Object.keys(names)
  const prediction = (c,m,p) => c.predictions.find(a=>a[0]===m && a[1]===p)[2]
  let deck, turn, scores, locked
  function start(){
    const pool = [...trials]
    deck = []
    while(deck.length<5){
      const chat = pool.splice(Math.floor(Math.random()*pool.length),1)[0]
      if (!deck.some(c=>c.id.slice(0,-1)===chat.id.slice(0,-1))) deck.push(chat)
    }
    scores = [0,0,0,0]
    turn = 0
    question()
  }
  function board(n){
    el('board').innerHTML=['You',...Object.values(names)].map((name,k)=>
      '<div><strong>'+name+'</strong><span>'+Array.from({length:5},(_,i)=>
        '<i class="'+(i<scores[k]?'hit':i<n?'miss':'')+'"></i>').join('')+
        '</span><b>'+scores[k]+' / '+(n||5)+'</b></div>').join('')
  }
  function question(){
    locked=false
    const c=deck[turn]
    board(turn)
    el('round').textContent='CHAT '+(turn+1)+' / 5'
    el('topic').textContent=c.event
    el('thread').replaceChildren()
    const lines=c.chat.split('\n')
    lines.forEach((line,i)=>{
      const [person,msg]=line.split(' · ')
      const box=document.createElement('div')
      box.className='msg '+(i===lines.length-1?'last':i%2?'other':'')
      const who=document.createElement('b')
      who.textContent=person
      box.append(who,msg)
      el('thread').append(box)
    })
    el('verdict').textContent=''
    el('advance').hidden=true
    el('options').replaceChildren()
    for(const choice of [...new Set(times(c.chat)),'NONE']){
      const button=document.createElement('button')
      button.textContent=choice==='NONE'?'No confirmed time':choice
      button.onclick=()=>{
        if(locked)return
        locked=true
        for(const b of el('options').children)b.disabled=true
        button.setAttribute('aria-pressed','true')
        const answers=[choice,...models.map(m=>prediction(c,m,'guided'))]
        answers.forEach((a,i)=>scores[i]+=Number(a===c.expected))
        board(turn+1)
        const result=choice===c.expected?'Correct. ':'Answer — '+c.expected+'. '
        el('verdict').textContent=result+models.map((m,i)=>names[m].split(' ')[0]+' '+answers[i+1]).join(' · ')
        if(turn===4){
          const best=Math.max(...scores.slice(1))
          el('verdict').textContent+='\nYou scored '+scores[0]+'/5. '+(scores[0]>best?'You beat all three models.':scores[0]===best?'You tied the best model.':'Best model score — '+best+'/5.')
        }
        el('advance').hidden=false
        el('advance').textContent=turn===4?'Play again':'Next chat'
        el('advance').focus({preventScroll:true})
      }
      el('options').append(button)
    }
  }
  el('advance').onclick=()=>{if(locked){if(++turn===5)start();else question()}}
  start()

  let group='full', selected=5
  const colors=['#006854','#aa461e','#374eb1']
  const pct=(n,d)=>(100*n/d).toFixed(1)+'%'
  function draw(){
    const data=measurements.filter(r=>r.group===group)
    const n=data[0].total, empty=n===96?32:28
    const metric=el('measure').value
    const denom={correct:n,none:empty,pairs:n/2}[metric]
    el('metricTitle').textContent=el('measure').selectedOptions[0].text
    el('all6').setAttribute('aria-pressed',String(n===96))
    el('new6').setAttribute('aria-pressed',String(n===72))
    el('bars').replaceChildren()
    el('matrix6').replaceChildren()
    let svg='<svg viewBox="0 0 400 225" role="img" aria-label="Median seconds per request against exact accuracy. Data in table below.">'
    for(let i=0;i<=4;i++){
      const y=185-40*i
      svg+='<path d="M46 '+y+'H379" stroke="#c1d0ca"/><text x="40" y="'+(y+5)+'" text-anchor="end">'+(40+i*10)+'%</text>'
      svg+='<text x="'+(46+66*i)+'" y="209">'+(i/2)+'s</text>'
    }
    data.forEach((r,i)=>{
      const color=colors[Math.floor(i/2)], value=pct(r[metric],denom)
      const b=document.createElement('button')
      b.style.setProperty('--color',color)
      b.innerHTML='<span>'+names[r.model]+' · '+r.mode+'</span><span class="track"><i style="width:'+value+'"></i></span><b>'+value+'</b>'
      b.setAttribute('aria-pressed',String(selected===i))
      b.onclick=()=>{selected=i;draw();el('bars').children[i].focus({preventScroll:true})}
      el('bars').append(b)
      const x=46+132*r.ms/1000,y=185-4*(100*r.correct/n-40)
      svg+='<g transform="translate('+x+' '+y+')"><title>'+names[r.model]+' '+r.mode+'</title>'
      if(i===selected)svg+='<circle r="12" stroke="'+color+'" fill="none"/>'
      svg+='<circle r="6" stroke-width="2.5" stroke="'+color+'" fill="'+(i%2?color:'#fff')+'"/></g>'
      const tr=el('matrix6').insertRow()
      for(const field of [names[r.model]+' · '+r.mode,r.correct+'/'+n,r.pairs+'/'+(n/2),r.none+'/'+empty,Math.round(r.ms)+' ms'])tr.insertCell().textContent=field
    })
    el('plot').innerHTML=svg+'</svg>'
    const r=data[selected]
    el('point').textContent=names[r.model]+' · '+r.mode+' · '+pct(r.correct,n)+' exact · '+(r.ms/1000).toFixed(2)+' s median'
    const mode=el('promptChoice').value
    el('matrixNote').textContent=n+' chats per model · '+empty+' unconfirmed'
    el('matrices').innerHTML=models.map((m,i)=>{
      const cells=[[0,0,0],[0,0,0]]
      for(const c of trials.filter(t=>group==='full'||t.new)){
        const a=prediction(c,m,mode)
        cells[Number(c.expected==='NONE')][a==='NONE'?1:/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(a)?0:2]++
      }
      return '<table><caption style="color:'+colors[i]+'">'+names[m]+'</caption><thead><tr><th>Actual</th><th>Time</th><th>NONE</th><th>Invalid</th></tr></thead><tbody>'+cells.map((row,j)=>'<tr><th>'+(j?'NONE':'Time')+'</th>'+row.map((v,k)=>'<td style="background:rgba('+(j===k?'34,163,122':'240,142,78')+','+(.04+.35*v/row.reduce((a,b)=>a+b))+')">'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
    }).join('')
  }
  el('all6').onclick=()=>{group='full';draw()}
  el('new6').onclick=()=>{group='new';draw()}
  el('measure').onchange=el('promptChoice').onchange=draw
  draw()
  function download(type){
    const records=trials.flatMap(c=>c.predictions.map(([model,prompt,answer,category,ms])=>({
      id:c.id,subset:c.new?'new':'original',event:c.event,chat:c.chat,expected:c.expected,model,prompt,answer,category,ms
    })))
    const quote=s=>'"'+String(s).replaceAll('"','""')+'"'
    const csv=[Object.keys(records[0]).join(','),...records.map(r=>Object.values(r).map(quote).join(','))].join('\r\n')
    const data=type==='csv'?'\uFEFF'+csv:JSON.stringify(records,null,2)
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([data],{type:type==='csv'?'text/csv;charset=utf-8':'application/json'}))
    link.download='confirmed-or-pending-576.'+type
    document.body.append(link);link.click();link.remove()
    setTimeout(()=>URL.revokeObjectURL(link.href),30000)
  }
  for(const type of ['csv','json'])el(type).onclick=()=>download(type)
}
