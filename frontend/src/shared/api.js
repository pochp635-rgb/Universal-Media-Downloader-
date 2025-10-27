const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'

export async function startBatchDownload({ links, quality }) {
  const res = await fetch(`${BASE_URL}/api/download`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ links, quality }),
  })
  return res.json()
}

export function subscribeProgress(id, onMessage) {
  const ev = new EventSource(`${BASE_URL}/api/progress/${id}`)
  ev.onmessage = (e) => onMessage(JSON.parse(e.data))
  return () => ev.close()
}

export async function pauseDownload(id) {
  await fetch(`${BASE_URL}/api/pause/${id}`, { method: 'POST' })
}

export async function resumeDownload(id) {
  await fetch(`${BASE_URL}/api/resume/${id}`, { method: 'POST' })
}

export async function getHistory() {
  const res = await fetch(`${BASE_URL}/api/history`)
  return res.json()
}