import { useEffect, useState } from 'react'
import { t } from '../shared/i18n'

export default function Queue({ lang }) {
  const [jobs, setJobs] = useState([])

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem('umd-queue') || '[]')
    setJobs(stored)
  }, [])

  return (
    <div className="space-y-3">
      <h2 className="text-xl font-semibold">{t(lang, 'ongoingDownloads')}</h2>
      {jobs.length === 0 && (
        <div className="card">{t(lang, 'noActiveDownloads')}</div>
      )}
      {jobs.map(job => (
        <div key={job.id} className="card">
          <div className="flex gap-3">
            <img className="w-40 h-24 object-cover rounded-xl" src={job.thumb} />
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <div className="font-medium truncate">{job.url}</div>
                <div className="text-xs text-slate-500">{job.quality}</div>
              </div>
              <div className="progress mt-2">
                <div className="progress-bar" style={{ width: `${job.progress}%` }} />
              </div>
              <div className="mt-2 flex gap-2">
                <button className="btn btn-outline">Pause</button>
                <button className="btn btn-outline">Resume</button>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}