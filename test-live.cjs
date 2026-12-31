const fs = require('node:fs')
const assert = require('node:assert/strict')
const code = ['data','qwen','model','live'].map(name=>fs.readFileSync('dist/'+name+'.js','utf8')).join('\n')
const {livePredict,normalizeChat} = new Function(code+'\nreturn {livePredict,normalizeChat}')()
for (const [chat,expected] of [
  ['Table booked for 7 pm\nWhat about 8 pm?\nI will ask','19:00'],
  ['Dinner booked at 7 pm\nWhat about 8 pm?\nThey moved us to 8 pm.', '20:00'],
  ['Meet at 09:15\nThey cancelled the appointment','NONE'],
  ['Could we meet at 6 pm?', 'NONE'],
  ['What about 12:45 pm?\nYes','12:45'],
  ['Meet at 12 am','00:00'],
  ['Jo: Meet at 7:05','07:05']
]) assert.equal(livePredict(normalizeChat(chat)).current,expected,chat)
console.log('Live predictor checks passed')
const explain = new Function(code+'\nreturn explainOutput')()
assert.match(explain('The time you mentioned (15:30) is confirmed.', 'At 15:30'), /mentioned 15:30/)
assert.match(explain('10:00 or 11:00', '10:00 or 11:00'), /did not give/)
assert.match(explain('18:00', '10:00'), /did not give/)
