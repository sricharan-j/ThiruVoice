import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { ballot, editorialState, save, validateVote } from './editorial'

export function reviewServer(reviewer: string, read = editorialState,
  persist = (votes: Awaited<ReturnType<typeof read>>['votes']) => save('reviews', votes)) {
  let writing = false
  return createServer(async (req, res) => {
    const host = '127.0.0.1:' + req.socket.localPort
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('Content-Security-Policy', "default-src 'none'; connect-src 'self'; script-src 'self'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'")
    res.setHeader('X-Content-Type-Options', 'nosniff')
    function send(status: number, message: unknown) {
      res.writeHead(status, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify(message))
    }
    if (req.headers.host !== host) return send(403, 'Loopback only')
    try {
      if (req.method === 'GET' && (req.url === '/' || req.url === '/review.js')) {
        const html = req.url === '/'
        const content = await readFile(new URL(html ? './review.html' : './review.js', import.meta.url))
        res.writeHead(200, { 'Content-Type': (html ? 'text/html' : 'text/javascript') + '; charset=utf-8' })
        res.end(content)
        return
      }
      if (req.method === 'GET' && req.url === '/queue') {
        const { queue, votes } = await read()
        return send(200, { reviewer, registered: queue.reviewers.includes(reviewer),
          rows: queue.candidates.map(({ draft, extra, verse, revision }) => ({
            draft, verse, revision, supplement: extra && { ...extra, authors: undefined },
            eligible: !!extra && !extra.authors.includes(reviewer),
            done: votes.some((v) => v.reviewer === reviewer && v.revision === revision && v.guideId === draft.id),
          })) })
      }
      if (req.method !== 'POST' || req.url !== '/decision') return send(404, 'Unknown path')
      if (req.headers.origin !== 'http://' + host || req.headers['content-type'] !== 'application/json') return send(403, 'Local JSON only')
      const chunks: Buffer[] = []
      let size = 0
      for await (const chunk of req) {
        size += chunk.length
        if (size > 8192) return send(413, 'Decision too long')
        chunks.push(chunk)
      }
      if (writing) return send(409, 'Busy. Try again.')
      writing = true
      try {
        const vote = ballot.omit({ reviewer: true }).parse(JSON.parse(Buffer.concat(chunks).toString('utf8')))
        const { queue, votes } = await read()
        const record = validateVote(queue, votes, { ...vote, reviewer, date: new Date().toISOString() })
        await persist([...votes, record])
        send(201, 'Decision saved for this revision.')
      } finally { writing = false }
    } catch {
      send(400, 'Could not save or load. Check the roster, revision, prior decision and reason, then reload.')
    }
  })
}
