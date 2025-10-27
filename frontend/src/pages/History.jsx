import { useEffect, useState } from 'react'
import { t } from '../shared/i18n'
import { startBatchDownload, subscribeProgress } from '../shared/api'

export default function History({ lang }) {
  const [items, setItems] = useState([])
  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem('umd-history') || '[]')
    setItems(stored)
  }, [])

  async function handleRedownload(item) {
    const res = await startBatchDownload({ links: [item.url], quality: item.quality || '1080p' })
    const job = (res.jobs || [])[0]
    if (!job) return
    const unsub = subscribeProgress(job.id, (msg) => {
      if (msg.status === 'completed') {
        try {
          const cur = JSON.parse(localStorage.getItem('umd-history') || '[]')
          const entry = { id: job.id, url: job.url, thumb: job.thumb, quality: job.quality }
          localStorage.setItem('umd-history', JSON.stringify([...cur, entry]))
        } catch {}
        unsub()
      }
    })
  }

  return (
    <div className="space-y-3">
      <h2 className="text-xl font-semibold">{t(lang, 'history')}</h2>
      {items.length === 0 && <div className="card">{t(lang, 'noHistoryYet')}</div>}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map(item => (
          <div key={item.id} className="card">
            <img className="w-full aspect-video object-cover rounded-xl" src={item.thumb} />
            <div className="mt-2 flex items-center justify-between">
              <div className="truncate text-sm">{item.url}</div>
              <button className="btn btn-outline" onClick={()=>handleRedownload(item)}>Re-download</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}