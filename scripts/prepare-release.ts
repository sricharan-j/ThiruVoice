import { compileRelease, editorialState, save } from './editorial'
const { queue, votes } = await editorialState()
const manifest = compileRelease(queue, votes)
await save('release', manifest)
console.log('Local release', manifest.version, manifest.entries.length, 'reviewed guides')
