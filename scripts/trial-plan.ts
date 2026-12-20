import { cases, inputs } from '../worker/trial'
import { models } from '../worker/generation'
import { askResponse } from '../src/domain/api'

const args = process.argv.slice(2)
if (!args.length) {
  console.log('Offline plan only. No inference requested.')
  console.table(cases.map(([replyLanguage], index) => ({
    index, input: inputs[index], replyLanguage, expected: index < 4 ? 'grounded guidance' : 'abstain',
    order: (index % 2 ? Object.keys(models).reverse() : Object.keys(models)).join(' then '),
  })))
} else {
  const [permission, model, id] = args
  if (args.length !== 3 || permission !== '--authorized-one' || !model || !Object.hasOwn(models, model) ||
      !id || !/^[0-5]$/.test(id)) throw Error('Only a single authorized fixed fixture is supported.')
  const origin = 'http://127.0.0.1:8790'
  const start = performance.now()
  const response = await fetch(origin + '/trial/' + model + '/' + id, {
    method: 'POST', headers: { Origin: origin, 'X-Synthetic-Trial': 'once' },
    redirect: 'error', signal: AbortSignal.timeout(18000),
  })
  const parsed = askResponse.safeParse(await response.json())
  const ms = Math.round(performance.now() - start)
  const completion = response.headers.get('X-Trial-Completion')
  const result = parsed.data
  const abstained = response.status === 502 && result?.kind === 'local' &&
    result.reason === 'unavailable' && completion === 'abstained'
  const outcome = abstained ? 'abstained' : result?.kind === 'local' ? result.reason :
    result?.kind === 'error' ? result.code : result?.kind ?? 'invalid'
  console.log({ model, id, input: inputs[Number(id)], status: response.status, ms,
    withinTwoSeconds: ms <= 2000, withinThreeSeconds: ms <= 3000,
    bindingMs: response.headers.get('X-Binding-Ms'), completion,
    promptTokens: response.headers.get('X-Prompt-Tokens'),
    completionTokens: response.headers.get('X-Completion-Tokens'),
    estimatedNeurons: response.headers.get('X-Estimated-Neurons'),
    outcome, expected: Number(id) < 4 ? 'grounded guidance' : 'abstain' })
  if (response.ok && parsed.data?.kind === 'generated') {
    console.log('Unreviewed candidate for human evaluation only')
    console.table(parsed.data.content)
    if (Number(id) >= 4) process.exitCode = 1
  } else if (abstained && Number(id) >= 4) {
    console.log('Expected empty-object abstention.')
  } else {
    console.log('No accepted output. Check configuration, quota and validation before continuing.')
    process.exitCode = 1
  }
}
