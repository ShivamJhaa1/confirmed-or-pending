// Learn how to update a single plan as messages arrive. No test labels used.
function cleanLine(line) {
  return line.replace(/^[^\d:·]{1,28}[:·]\s*/, '').trim()
}
function features(line) {
  const s = cleanLine(line).toLowerCase().replace(/’/g,"'")
  const tokens = s.replace(/\d\d:\d\d/g, ' time ').match(/[a-z']+/g) || []
  const cues = [
    /\?|\b(could|should|can we|maybe|how about|would|what about|prefer|works better|possible|suggest|requested|thinking)\b/,
    /\b(cancelled|canceled|called off|postponed|scrap|cancel|call it off|no longer|withdrawn|off the calendar)\b/,
    /\b(moved|rescheduled|switched|changed|updated|pushed|shifted|rebooked|new time|instead it is|go with|make it)\b/,
    /\b(confirmed|reserved|booked|agreed|settled|see you|locked|definitely|scheduled|deal|approved|sounds good|yes|done|sure|works for me)\b/,
    /\b(ask|check|call|try|waiting|pending|if|let you know|not yet|investigate|wait|decide later)\b/,
    /\b(not|no|never|can't|didn't|hasn't|couldn't|won't|isn't|wasn't|failed|declined|original|still|same|keep|stick)\b/,
    /\b(bus|arrive|train|finish|shift|land|drive|pick you up)\b/,
    /\btime\b/
  ]
  const f = {bias:1}
  tokens.forEach(t=>f['word:'+t]=0.5)
  cues.forEach((re,i)=>{if(re.test(s))f['cue:'+i]=2})
  return f
}
const examples = {
  keep:['Could we do 20:00 instead?','Maybe 16:00','I prefer 18:00','Can we move it to 18:30?',
    'Let me check','I will call them','I will ask if they can switch','Still waiting for confirmation',
    'We have not confirmed 18:00 yet','No, keep the original','They declined the change',
    'They could not change it','I arrive at 14:30','My bus leaves at 10:30','No change','Same time as before',
    'Should we cancel?','Is it confirmed for 10:30?','Could it be cancelled?','They have not cancelled it',
    'The new time is not confirmed','I get off my shift at 14:30','What about 13:15?','That works better for me too'],
  set:['Table booked for 19:00','We are meeting at 12:00','Reservation confirmed for 13:45',
    'Confirmed','Yes','Deal','See you then','Done','Sounds good','They said yes',
    'We agreed on 17:00','I moved it to 09:00','I called and they moved us to 20:00',
    'Just switched us to the later slot','Yes, I changed it','I rescheduled for 17:00',
    'I updated the invite','They approved it','Let’s go with 12:00','Kickoff is at 14:30',
    'Class starts at 08:00','Meet at 17:30','Tickets bought for 12:00','The deadline is 09:00',
    'It is scheduled for 13:15','Booked','Yes, that works for me'],
  clear:['Cancelled','It is canceled','They cancelled our 19:00 reservation','We called off the meeting',
    'Let’s cancel tonight','They postponed the game','No longer happening','The appointment was withdrawn',
    'We cancelled it and will decide later','It is off the calendar','The game was called off','Call it off']
}
const classes = Object.keys(examples)
const weights = classes.map(()=>({}))
const dot = (w,x)=>Object.keys(x).reduce((sum,k)=>sum+(w[k]||0)*x[k],0)
const train = classes.flatMap((label,k)=>examples[label].map(s=>[features(s),k]))
// Batch gradient descent for a three-class logistic regression.
for(let epoch=0;epoch<150;epoch++){
  const grad=classes.map(()=>({}))
  for(const [x,y] of train){
    const exp=weights.map(w=>Math.exp(dot(w,x)))
    const sum=exp.reduce((a,b)=>a+b)
    grad.forEach((g,k)=>{
      const delta=Number(y===k)-exp[k]/sum
      for(const token in x)g[token]=(g[token]||0)+delta*x[token]
    })
  }
  weights.forEach((w,k)=>{for(const t in grad[k])w[t]=(w[t]||0)*.998+grad[k][t]/train.length})
}
function livePredict(chat){
  let current='NONE', candidate=null
  const trace=[]
  for(const line of chat.split('\n').filter(s=>s.trim())){
    const t=times(line).at(-1)
    if(t)candidate=t
    const f=features(line)
    const scores=weights.map(w=>dot(w,f))
    const action=classes[scores.indexOf(Math.max(...scores))]
    if(action==='set'&&candidate)current=candidate
    if(action==='clear'){current='NONE';candidate=null}
    trace.push([line,action,current])
  }
  return {current,trace}
}
function normalizeChat(text){
  return text.replace(/\b(1[0-2]|0?[1-9])(?::([0-5]\d))?\s*([ap])\.?m\b\.?/gi,
    (_,h,m,p)=>String(Number(h)%12+(p.toLowerCase()==='p'?12:0)).padStart(2,'0')+':'+(m||'00'))
    .replace(/\b(\d):([0-5]\d)\b/g,'0$1:$2')
}
function explainOutput(raw,chat){
  const valid=times(chat)
  if(raw==='NONE'||valid.includes(raw))return 'Qwen returned “'+raw+'”'
  const found=[...new Set(times(raw))]
  const hint=found.length===1 && valid.includes(found[0]) && !/\bNONE\b/i.test(raw)
    ? 'Qwen mentioned '+found[0]+'. Check the wording before using it.'
    : 'Qwen did not give a single valid answer. Check the original chat.'
  return hint+' Raw output (limited to 16 tokens) — “'+raw+'”'
}
