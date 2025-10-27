import { useEffect, useRef, useState } from 'react'
import { startBatchDownload, subscribeProgress, pauseDownload, resumeDownload } from '../shared/api'
import { t } from '../shared/i18n'

function parseLinks(text) {
  return text
    .split(/\n|,|\s+/)
    .map(s => s.trim())
    .filter(Boolean)
}

function platformFromUrl(url) {
  try {
    const u = new URL(url)
    const h = u.hostname.replace('www.', '')
    if (h.includes('youtube.com') || h.includes('youtu.be')) return 'YouTube'
    if (h.includes('facebook.com')) return 'Facebook'
    if (h.includes('instagram.com')) return 'Instagram'
    if (h.includes('tiktok.com')) return 'TikTok'
    if (h.includes('x.com') || h.includes('twitter.com')) return 'Twitter/X'
    if (h.includes('reddit.com')) return 'Reddit'
    if (h.includes('pinterest.com')) return 'Pinterest'
    return h
  } catch { return 'Unknown' }
}

function youtubeThumb(url) {
  try {
    const u = new URL(url)
    let id = null
    if (u.hostname.includes('youtu.be')) id = u.pathname.slice(1)
    if (u.hostname.includes('youtube.com')) id = u.searchParams.get('v')
    return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : null
  } catch { return null }
}

const placeholderThumb = 'https://via.placeholder.com/480x270.png?text=Preview'

export default function Home({ lang }) {
  const [text, setText] = useState('')
  const [links, setLinks] = useState([])
  const [quality, setQuality] = useState('1080p')
  const [items, setItems] = useState([])
  const dropRef = useRef(null)

  useEffect(() => {
    const onPaste = (e) => {
      const pasted = e.clipboardData?.getData('text') || ''
      if (pasted) {
        setText(prev => (prev ? prev + '\n' : '') + pasted)
      }
    }
    window.addEventListener('paste', onPaste)
    return () => window.removeEventListener('paste', onPaste)
  }, [])

  useEffect(() => { setLinks(parseLinks(text)) }, [text])

  useEffect(() => {
    const el = dropRef.current
    if (!el) return
    const onDragOver = (e) => { e.preventDefault(); el.classList.add('ring-2','ring-brand') }
    const onDragLeave = () => el.classList.remove('ring-2','ring-brand')
    const onDrop = (e) => {
      e.preventDefault(); el.classList.remove('ring-2','ring-brand')
      const dropped = e.dataTransfer.getData('text')
      if (dropped) setText(prev => (prev ? prev + '\n' : '') + dropped)
    }
    el.addEventListener('dragover', onDragOver)
    el.addEventListener('dragleave', onDragLeave)
    el.addEventListener('drop', onDrop)
    return () => {
      el.removeEventListener('dragover', onDragOver)
      el.removeEventListener('dragleave', onDragLeave)
      el.removeEventListener('drop', onDrop)
    }
  }, [])

  const previews = links.map((url) => ({
    url,
    platform: platformFromUrl(url),
    thumb: youtubeThumb(url) || placeholderThumb,
    title: 'Media Preview',
  }))

  async function handleDownload() {
    const res = await startBatchDownload({ links, quality })
    const jobs = res.jobs || []
    const next = jobs.map(j => ({ id: j.id, url: j.url, thumb: j.thumb, quality, progress: 0, status: 'queued' }))
    setItems(next)
    // subscribe to each job's SSE
    next.forEach(job => {
      const unsub = subscribeProgress(job.id, (msg) => {
        setItems(prev => prev.map(it => it.id === job.id ? { ...it, progress: msg.progress, status: msg.status } : it))
        if (msg.status === 'completed') {
          try {
            const cur = JSON.parse(localStorage.getItem('umd-history') || '[]')
            const found = (prev => prev.find(i => i.id === job.id))(next)
            const entry = { id: job.id, url: job.url, thumb: job.thumb, quality: job.quality }
            localStorage.setItem('umd-history', JSON.stringify([...cur, entry]))
          } catch {}
          unsub()
        }
      })
    })
    localStorage.setItem('umd-queue', JSON.stringify(next))
  }

  async function handlePause(id) {
    await pauseDownload(id)
  }
  async function handleResume(id) {
    await resumeDownload(id)
  }

  return (
    <div className="space-y-6">
      <section className="card">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">{t(lang, 'pastePrompt')}</h2>
          <div className="flex items-center gap-2">
            <label className="text-sm">{t(lang, 'quality')}</label>
            <select className="input w-auto" value={quality} onChange={(e)=>setQuality(e.target.value)}>
              <option>1080p</option>
              <option>720p</option>
              <option>480p</option>
              <option>360p</option>
            </select>
          </div>
        </div>
        <div ref={dropRef} className="mt-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-4">
          <textarea
            className="input min-h-[140px]"
            placeholder="Paste or drop multiple links (one per line)"
            value={text}
            onChange={(e)=>setText(e.target.value)}
          />
          <div className="mt-3 flex items-center justify-between">
            <span className="text-sm text-slate-500">{t(lang, 'detectedLinks', { n: links.length })}</span>
            <button className="btn btn-primary" onClick={handleDownload}>{t(lang, 'download')}</button>
          </div>
        </div>
      </section>

      {previews.length > 0 && (
        <section className="space-y-3">
          <h3 className="text-lg font-semibold">{t(lang, 'preview')}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {previews.map((p) => (
              <div key={p.url} className="card">
                <img className="w-full aspect-video object-cover rounded-xl" src={p.thumb} alt="preview" />
                <div className="mt-3 flex items-center justify-between">
                  <div>
                    <div className="font-medium">{p.title}</div>
                    <div className="text-xs text-slate-500">{p.platform}</div>
                  </div>
                  <button className="btn btn-outline">{t(lang, 'add')}</button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {items.length > 0 && (
        <section className="card">
          <h3 className="text-lg font-semibold">{t(lang, 'queued')}</h3>
          <div className="mt-3 space-y-3">
            {items.map(item => (
              <div key={item.id} className="flex gap-3">
                <img className="w-40 h-24 object-cover rounded-xl" src={item.thumb} />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <div className="font-medium truncate">{item.url}</div>
                    <div className="text-xs text-slate-500">{item.quality}</div>
                  </div>
                  <div className="progress mt-2">
                    <div className="progress-bar" style={{ width: `${item.progress}%` }} />
                  </div>
                  <div className="mt-2 flex gap-2">
                    <button className="btn btn-outline" onClick={()=>handlePause(item.id)}>Pause</button>
                    <button className="btn btn-outline" onClick={()=>handleResume(item.id)}>Resume</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}