const express = require('express')
const cors = require('cors')
const { v4: uuidv4 } = require('uuid')

const app = express()
app.use(express.json())
app.use(cors({ origin: 'http://localhost:5173' }))

const jobs = new Map() // id -> { url, quality, progress, status, speed, eta, paused }
const clients = new Map() // id -> Set(res)
const history = []

function startMockDownload(job) {
  job.status = 'downloading'
  job.progress = 0
  job.paused = false
  job.speed = (Math.random() * 3 + 2).toFixed(2) // MB/s
  job.eta = 0

  const interval = setInterval(() => {
    if (job.paused) return
    const inc = Math.random() * 8 + 4
    job.progress = Math.min(100, job.progress + inc)
    job.eta = Math.max(0, Math.round((100 - job.progress) / (inc)))

    // emit to SSE clients
    const set = clients.get(job.id)
    if (set) {
      const payload = JSON.stringify({
        id: job.id,
        progress: job.progress,
        status: job.status,
        speed: job.speed,
        eta: job.eta,
      })
      for (const res of set) {
        res.write(`data: ${payload}\n\n`)
      }
    }

    if (job.progress >= 100) {
      clearInterval(interval)
      job.status = 'completed'
      history.push({
        id: job.id,
        url: job.url,
        thumb: job.thumb,
        quality: job.quality,
        completedAt: Date.now(),
      })
      const set = clients.get(job.id)
      if (set) {
        const payload = JSON.stringify({ id: job.id, progress: 100, status: 'completed' })
        for (const res of set) res.write(`data: ${payload}\n\n`)
      }
    }
  }, 1000)
}

app.post('/api/download', (req, res) => {
  const { links = [], quality = '1080p' } = req.body || {}
  const batch = []
  for (const url of links) {
    const id = uuidv4()
    const thumb = youtubeThumb(url) || 'https://via.placeholder.com/480x270.png?text=Preview'
    const job = { id, url, thumb, quality, progress: 0, status: 'queued', paused: false }
    jobs.set(id, job)
    batch.push({ id, url, quality, thumb })
    startMockDownload(job)
  }
  res.json({ jobs: batch })
})

app.get('/api/progress/:id', (req, res) => {
  const { id } = req.params
  const job = jobs.get(id)
  if (!job) return res.status(404).end()

  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')
  res.flushHeaders?.()

  if (!clients.has(id)) clients.set(id, new Set())
  clients.get(id).add(res)

  req.on('close', () => {
    clients.get(id)?.delete(res)
  })

  // send initial snapshot
  res.write(`data: ${JSON.stringify({ id, progress: job.progress, status: job.status })}\n\n`)
})

app.post('/api/pause/:id', (req, res) => {
  const job = jobs.get(req.params.id)
  if (!job) return res.status(404).json({ error: 'Not found' })
  job.paused = true
  job.status = 'paused'
  res.json({ ok: true })
})

app.post('/api/resume/:id', (req, res) => {
  const job = jobs.get(req.params.id)
  if (!job) return res.status(404).json({ error: 'Not found' })
  job.paused = false
  job.status = 'downloading'
  res.json({ ok: true })
})

app.get('/api/history', (req, res) => {
  res.json({ items: history })
})

function youtubeThumb(url) {
  try {
    const u = new URL(url)
    let id = null
    if (u.hostname.includes('youtu.be')) id = u.pathname.slice(1)
    if (u.hostname.includes('youtube.com')) id = u.searchParams.get('v')
    return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : null
  } catch { return null }
}

const PORT = process.env.PORT || 3001
app.listen(PORT, () => console.log(`UMD backend listening on http://localhost:${PORT}`))