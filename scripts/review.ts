import { reviewServer } from './review-server'
import { editorialState } from './editorial'

const reviewer = process.argv[2] ?? ''
const { queue } = await editorialState()
if (reviewer && !queue.reviewers.includes(reviewer)) throw Error('Register this reviewer ID in data/guides/editors.json first.')
reviewServer(reviewer).listen(8791, '127.0.0.1', () => {
  console.log('Review at http://127.0.0.1:8791/ ·', reviewer || 'read only')
})
