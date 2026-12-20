const el = id => document.getElementById(id)
const form = document.querySelector('form')
const fields = document.querySelector('fieldset')
const pick = el('pick')
const content = el('content')
const status = el('status')
function add(tag, text) {
  const node = document.createElement(tag)
  node.textContent = text
  content.append(node)
  return node
}
const response = await fetch('/queue')
if (!response.ok) throw Error('Review queue unavailable')
const { rows, registered, reviewer } = await response.json()
el('identity').textContent = registered ? 'Reviewer · ' + reviewer : 'Read only. Start the review command with a registered reviewer ID to record decisions.'
for (const { draft } of rows) pick.add(new Option(draft.id + ' · ' + draft.goal, draft.id))
function show() {
  form.reset()
  status.textContent = ''
  const { draft, verse, revision, supplement, eligible, done } = rows[pick.selectedIndex]
  content.replaceChildren()
  add('small', 'Revision ' + revision)
  add('h2', 'Kural ' + verse.id + ' · ' + verse.chapterNameTa)
  for (const line of [verse.line1, verse.line2]) add('blockquote', line).lang = 'ta'
  for (const [name, href] of [['Source', verse.sourceUrl], ['Tamil reference', verse.referenceUrl]]) {
    const link = add('a', name)
    link.href = href
    link.target = '_blank'
    link.rel = 'noreferrer'
    content.append('  ·  ')
  }
  add('small', verse.sourceVersion)
  add('h2', draft.goal + ' · ' + draft.theme)
  for (const example of Object.values(draft.examples)) add('p', example)
  if (draft.aliases.length) add('p', draft.aliases.join(', '))
  for (const [key, title] of [['meaning','Plain meaning'],['application','Application'],['nextStep','Practical step']]) {
    add('h2', title)
    add('p', draft[key])
    if (supplement?.tamil) add('p', supplement.tamil[key]).lang = 'ta'
  }
  if (supplement?.tanglish) add('p', supplement.tanglish)
  if (supplement?.anchors) add('p', 'AI anchors · ' + Object.values(supplement.anchors).flat().join(', '))
  add('h2', 'Follow-ups')
  for (const link of draft.followUps) {
    const target = rows.find(row => row.draft.id === link.id)
    add('p', link.label + ' → ' + link.id + ' · ' + target.draft.goal)
  }
  fields.disabled = !registered || !eligible || done
  el('availability').textContent = done ? 'You already reviewed this revision.' :
    !eligible ? 'Author metadata is missing or this reviewer is an author.' : ''
}
pick.onchange = show
show()
form.onsubmit = async event => {
  event.preventDefault()
  const row = rows[pick.selectedIndex]
  const body = { guideId: row.draft.id, revision: row.revision, decision: el('decision').value,
    reason: el('reason').value, independent: el('independent').checked }
  pick.disabled = fields.disabled = true
  try {
    const saved = await fetch('/decision', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    status.textContent = await saved.json()
    row.done = saved.ok
  } catch { status.textContent = 'Connection lost. Reload to check whether the decision was saved.' }
  finally { pick.disabled = false; fields.disabled = row.done }
}
