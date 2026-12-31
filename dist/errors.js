{
  const filters = ['model','mode','kind','context','distractor']
  let index = 0
  function displayErrors(step) {
    const matches = errorData.errors.filter(row => filters.every(key => {
      const value = el('filter-'+key).value
      return !value || String(row[key]) === value
    }))
    index = step && matches.length ? (index+step+matches.length)%matches.length : 0
    el('error-count').textContent = matches.length ? (index+1)+' of '+matches.length+' errors' : 'No errors match these filters.'
    el('error-example').hidden = !matches.length
    el('previous-error').disabled = el('next-error').disabled = matches.length < 2
    if (!matches.length) return
    const row = matches[index]
    const key = row.pair+row.variant
    el('error-title').textContent = key+' · '+row.event+' · '+row.kind
    el('error-chat').textContent = errorData.chats[key]
    el('error-answer').textContent = row.model+' ('+row.mode+') returned '+JSON.stringify(row.raw)+'. Expected '+row.expected+'.'
  }
  for (const key of filters) {
    const control = el('filter-'+key)
    for (const value of new Set(errorData.errors.map(r=>r[key]))) {
      control.add(new Option(key==='distractor' ? (value?'Distractor examples':'Other examples') : value,value))
    }
    control.onchange = () => displayErrors(0)
  }
  el('previous-error').onclick = () => displayErrors(-1)
  el('next-error').onclick = () => displayErrors(1)
  el('reset-errors').onclick = () => {
    for (const key of filters) el('filter-'+key).value = ''
    displayErrors(0)
  }
  displayErrors(0)
}
