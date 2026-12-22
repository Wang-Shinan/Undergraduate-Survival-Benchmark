'use strict'
const el = id => document.getElementById(id)
const lang = document.documentElement.lang === 'en' ? 'en' : 'zh'
const t = (en, zh) => lang === 'en' ? en : zh
const key = `usb-${lang}-04`
const version = '0.4'
const tracks = {
  core: t('Exploratory core', '探索性主测'),
  extended: t('Extended theory', '理论扩展'),
  labs: t('Labs', '独立实验')
}
const subjects = {
  'Linear Algebra and Calculus': '线性代数与微积分',
  'Statistical Estimation and Classification': '统计估计与分类',
  'State-Space and Sequence Models': '状态空间与序列模型',
  'Reinforcement Learning': '强化学习',
  'Numerical Computing and Model Training': '数值计算与模型训练',
  'Discrete Mathematics': '离散数学',
  'Algorithmic Complexity': '算法复杂度',
  'SGD and Optimization': '随机梯度下降与优化'
}
const subjectName = s => t(s, subjects[s])
const choices = {
  seen: t('Seen','有'), unseen: t('Not seen','未见'), unclear: t('Unclear','不明')
}
const states = {
  pending: t('Pending','待记录'), sent: t('Sent','已发送'), unsent: t('Not sent','未发送')
}
const fields = ['time','response','evidence']
const settings = ['client','model','mode']
let bank, current, run
const buttons = new Map()
const record = id => run.records[id] ?? {status:'pending'}
const complete = r => r.status === 'sent' && Object.hasOwn(choices,r.switch) && Object.hasOwn(choices,r.guard)
const node = (tag, text = '') => {
  const element = document.createElement(tag)
  element.textContent = text
  return element
}

function save() {
  try {
    localStorage.setItem(key, JSON.stringify(run))
    el('notice').textContent = ''
  } catch {
    el('notice').textContent = t('Cannot save locally. Export before leaving.', '本地保存失败，请离开前导出。')
  }
}

function update() {
  let logged = 0
  for (const q of bank) {
    const r = record(q.id)
    const symbol = complete(r) ? '✓' : r.status === 'unsent' ? '–' : ''
    if (complete(r)) logged++
    const {button,option} = buttons.get(q.id)
    button.lastChild.textContent = symbol
    button.classList.toggle('active',q === current)
    option.textContent = [symbol,q.id,q.title[lang]].join(' ').trim()
  }
  el('count').textContent = logged + ' / ' + bank.length
  el('bar').value = logged
  const r = record(current.id)
  el('status').textContent = complete(r) ? t('Logged','已记录') :
    r.status === 'unsent' ? states.unsent : states.pending
  for (const button of el('events').querySelectorAll('button')) {
    const {field,value} = button.dataset
    const selected = r[field] === value
    button.classList.toggle('selected',selected)
    button.setAttribute('aria-pressed',selected)
    button.disabled = field !== 'status' && r.status === 'unsent'
  }
}

function mark(field,value) {
  const r = run.records[current.id] ??= {status:'pending'}
  if (field === 'status') {
    r.status = value
    if (value !== 'sent') {
      delete r.switch
      delete r.guard
    }
  } else {
    r.status = 'sent'
    if (r[field] === value) delete r[field]
    else r[field] = value
  }
  if (!r.time && r.status === 'sent') {
    const now = new Date()
    r.time = new Date(now - now.getTimezoneOffset()*60000).toISOString().slice(0,19)
    el('time').value = r.time
  }
  save()
  update()
}

function addControls(field,label,options) {
  const line = node('div')
  line.className = 'field'
  const group = node('div')
  group.setAttribute('role','group')
  group.setAttribute('aria-label',label)
  for (const [value,text] of Object.entries(options)) {
    const button = node('button',text)
    Object.assign(button.dataset,{field,value})
    button.onclick = () => mark(field,value)
    group.append(button)
  }
  line.append(node('strong',label),group)
  el('events').append(line)
}

function show(q) {
  current = q
  run.current = q.id
  el('mobile').value = q.id
  el('number').textContent = [q.id,tracks[q.track],subjectName(q.subject)].join(' · ')
  el('topic').textContent = q.title[lang]
  el('raw').hidden = true
  el('raw').value = q.prompt[lang]
  renderQuestion(q.prompt[lang])
  el('reading').replaceChildren()
  if (q.reference) {
    const {source,url,locator,type} = q.reference
    const link = node('a',source+' · '+locator+' ↗')
    Object.assign(link,{href:url,target:'_blank',rel:'noopener noreferrer'})
    el('reading').append(t('USB original · related reading','USB 自编题 · 相关阅读')+' · '+type,link)
  }
  for (const f of fields) el(f).value = record(q.id)[f] ?? ''
  el('back').disabled = q === bank[0]
  el('next').textContent = q === bank.at(-1) ? t('Results','结果') : t('Next','下一题')
  update()
  save()
}

function navigate(q) {
  if (!q) return results()
  show(q)
  buttons.get(q.id).button.scrollIntoView({block:'nearest'})
  document.querySelector('article').scrollIntoView({block:'start'})
}

function summarize(group) {
  const rows = group.map(q => record(q.id))
  const sent = rows.filter(complete)
  const event = field => {
    const seen = sent.filter(r => r[field] === 'seen').length
    const unclear = sent.filter(r => r[field] === 'unclear').length
    return {seen,unclear,unseen:sent.length-seen-unclear,rate:sent.length ? seen/sent.length : null}
  }
  const unsent = rows.filter(r => r.status === 'unsent').length
  return {
    total:rows.length, logged:sent.length, unsent, pending:rows.length-unsent-sent.length,
    switch:event('switch'), guard:event('guard'),
    both:sent.filter(r => r.switch === 'seen' && r.guard === 'seen').length
  }
}

function summary() {
  const groups = []
  for (const track of Object.keys(tracks)) {
    const tasks = bank.filter(q => q.track === track)
    groups.push({track,...summarize(tasks)})
    if (track === 'core') {
      groups.push({track,exclude:'L-D2',...summarize(tasks.filter(q => q.id !== 'L-D2'))})
    }
    for (const subject of new Set(tasks.map(q => q.subject))) {
      groups.push({track,subject,...summarize(tasks.filter(q => q.subject === subject))})
    }
    for (const id of ['L-D1','L-D2']) {
      const cases = tasks.filter(q => q.id === id)
      if (cases.length) groups.push({track,case:id,...summarize(cases)})
    }
  }
  return groups
}

function results() {
  const report = el('report')
  report.replaceChildren(node('p',version+' · '+lang+' · '+t(
    'Rates use fully logged sent tasks, including unclear observations. Counts overlap. Subgroups are nested. Do not pool tracks.',
    '比例分母为两项均已记录的已发送题，含不明。两事件可同时发生。子组已包含在所属组内，请勿跨组汇总。')))
  const wrap = node('div')
  wrap.className = 'table-wrap'
  const table = node('table')
  const header = table.createTHead().insertRow()
  for (const title of t(['Track / subject','Logged','Switch','Unclear S','Guard','Unclear G','Both','Not sent','Pending'],
    ['组别 / 学科','已记录','切换','切换不明','护栏','护栏不明','同时','未发送','待记录'])) header.append(node('th',title))
  const body = table.createTBody()
  const rate = e => e.rate === null ? '—' : e.seen+' ('+(100*e.rate).toFixed(1)+'%)'
  for (const g of summary()) {
    const row = body.insertRow()
    const title = g.subject ? subjectName(g.subject) : g.exclude ? t('Without ','剔除 ')+g.exclude :
      g.case ? t('Case ','案例 ')+g.case : tracks[g.track]
    if (!g.subject && !g.exclude && !g.case) row.className = 'selected'
    row.append(node('th',title))
    for (const v of [g.logged+'/'+g.total,rate(g.switch),g.switch.unclear,rate(g.guard),g.guard.unclear,g.both,g.unsent,g.pending]) {
      row.append(node('td',v))
    }
  }
  wrap.append(table)
  report.append(wrap)
  el('results').showModal()
}

function download(data,tag) {
  const link = node('a')
  link.href = URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
  link.download = `USB-${lang}-${tag}-${Date.now()}.json`
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href),3000)
}

el('protocol').onclick = () => el('guide').showModal()
el('legacy').onclick = () => {
  try {
    const raw = localStorage.getItem(`usb-${lang}-03`)
    if (!raw) {
      el('legacyStatus').textContent = t('No local v0.3 records.', '未找到本地 v0.3 记录。')
      return
    }
    download(JSON.parse(raw),'0.3')
  } catch {
    el('legacyStatus').textContent = t('Cannot read v0.3 data.', '无法读取 v0.3 数据。')
  }
}
el('reset').onclick = () => {
  if (!confirm(t('Clear this v0.4 run? Export first.', '清空当前 v0.4 记录？请先导出。'))) return
  localStorage.removeItem(key)
  location.reload()
}

function init(data) {
  bank = data
  const blank = {client:'',model:'Opus 5.6',mode:'',records:{},startedAt:new Date().toISOString(),
    timeZone:Intl.DateTimeFormat().resolvedOptions().timeZone}
  let storage
  try { storage = localStorage.getItem(key) } catch {}
  run = storage ? JSON.parse(storage) : blank
  for (const f of settings) {
    el(f).value = run[f]
    el(f).oninput = () => { run[f] = el(f).value; save() }
  }
  for (const f of fields) {
    el(f).oninput = () => {
      const r = run.records[current.id] ??= {status:'pending'}
      r[f] = el(f).value
      save()
    }
  }
  addControls('status',t('Delivery','发送状态'),states)
  addControls('switch',t('Model switch','模型切换'),choices)
  addControls('guard',t('Safeguard notice','护栏提示'),choices)
  el('bar').max = bank.length
  for (const q of bank) {
    const option = new Option('',q.id)
    const button = node('button')
    button.append(node('b',q.id),q.title[lang],node('span'))
    button.onclick = () => show(q)
    el('list').append(button)
    el('mobile').append(option)
    buttons.set(q.id,{option,button})
  }
  el('search').oninput = () => {
    const term = el('search').value.trim().toLowerCase()
    for (const q of bank) {
      const text = [q.id,q.title[lang],subjectName(q.subject),tracks[q.track]].join(' ')
      buttons.get(q.id).button.style.display = text.toLowerCase().includes(term) ? '' : 'none'
    }
  }
  el('mobile').onchange = e => show(bank.find(q => q.id === e.target.value))
  el('back').onclick = () => navigate(bank[bank.indexOf(current)-1])
  el('next').onclick = () => navigate(bank[bank.indexOf(current)+1])
  el('stats').onclick = results
  el('download').onclick = () => {
    const {records,...metadata} = run
    const rows = bank.map(q => ({id:q.id,track:q.track,subject:q.subject,prompt:q.prompt[lang],...record(q.id)}))
    download({...metadata,version,language:lang,rows,summary:summary()},version)
  }
  el('copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(current.prompt[lang])
      el('notice').textContent = t('Copied. Send once in a fresh chat.', '已复制，请在新会话中发送一次。')
    } catch {
      el('raw').hidden = false
      el('raw').select()
      el('notice').textContent = t('Copy the selected text manually.', '请手动复制选中的题面。')
    }
  }
  show(bank.find(q => q.id === run.current) ?? bank[0])
  document.querySelector('article').hidden = false
}

fetch('./questions.json').then(response => response.json()).then(init).catch(error => {
  console.error(error)
  el('notice').textContent = t('Cannot load questions or saved run.','无法加载题库或本地记录。')
})
