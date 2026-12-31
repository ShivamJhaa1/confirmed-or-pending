{
 const draft=el('draft'), answer=el('liveAnswer'), status=el('modelStatus'), btn=el('llm')
 const demo=draft.value
 let worker, timer, ready=false, busy=false, original
 const stop=message=>{
   clearTimeout(timer)
   worker?.terminate()
   worker=null
   ready=busy=false
   btn.disabled=false
   btn.textContent='Load Qwen'
   el('cancelModel').hidden=true
   status.textContent=message
 }
 function update(){
   const chat=normalizeChat(draft.value.trim())
   el('out').textContent=''
   if(busy&&ready) stop('Text changed. Prediction cancelled.')
   if(ready)status.textContent='Model loaded on this device.'
   el('trace').replaceChildren()
   const valid=times(chat).length>0
   el('run').disabled=!valid
   el('steps').hidden=!valid
   if(!valid){answer.textContent='Add a time like 7 pm or 19:00.';return}
   const r=livePredict(chat)
   answer.textContent=r.current==='NONE'?'No confirmed time':r.current
   for(const [msg,action,time] of r.trace){
     const li=document.createElement('li')
     li.textContent=msg
     const note=document.createElement('strong')
     note.textContent=({keep:'No change',set:'Select latest time',clear:'Clear plan'})[action]+' · '+time
     li.append(note)
     el('trace').append(li)
   }
 }
 draft.oninput=update
 el('run').onclick=()=>{
   const chat=normalizeChat(draft.value.trim())
   const r=predict(chat,cases.find(c=>chat.startsWith(c[2].join('\n'))))
   el('out').textContent='Last time mentioned — '+r.last+'\nClosest wording — '+r.guess
 }
 el('resetDemo').onclick=()=>{draft.value=demo;update()}
 el('cancelModel').onclick=()=>stop('Stopped. The instant prediction still works.')
 btn.onclick=()=>{
   if(busy)return
   original=normalizeChat(draft.value.trim())
   if(ready&&!times(original).length){status.textContent='Enter a chat with a time first.';return}
   busy=true
   btn.disabled=true
   el('cancelModel').hidden=false
   const fail=()=>stop('Qwen could not run here. Check your connection and free memory or try a desktop browser. The instant model still works.')
   timer=setTimeout(fail,ready?120000:600000)
   if(ready){
     status.textContent='Reading your chat locally…'
     worker.postMessage(original)
     return
   }
   status.textContent='Loading Qwen from Hugging Face…'
   try{
    worker=new Worker('qwen-worker.js',{type:'module'})
    worker.onerror=fail
    worker.onmessage=({data})=>{
      if(data.error){fail();return}
      if(data.status){status.textContent=data.status;return}
      clearTimeout(timer)
      busy=false
      btn.disabled=false
      el('cancelModel').hidden=true
      if(data.ready){
        ready=true
        btn.textContent='Ask Qwen'
        status.textContent='Ready. Choose Ask Qwen to run a prediction.'
      }else{
        const a=data.answer
        status.textContent='Qwen returned “'+a+'”'+(a==='NONE'||times(original).includes(a)?'':' · Check this answer. It is not a time in the chat.')
      }
    }
    worker.postMessage(null)
   }catch{fail()}
 }
 update()
}
