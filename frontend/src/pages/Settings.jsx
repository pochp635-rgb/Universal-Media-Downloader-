import { t } from '../shared/i18n'

export default function Settings({ theme, setTheme, lang, setLang }) {
  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">{t(lang, 'settings')}</h2>
      <div className="card space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <div className="font-medium">{t(lang, 'theme')}</div>
            <div className="text-sm text-slate-500">Choose light or dark appearance</div>
          </div>
          <select className="input w-auto" value={theme} onChange={(e)=>setTheme(e.target.value)}>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <div className="font-medium">{t(lang, 'language')}</div>
            <div className="text-sm text-slate-500">Multilingual UI (EN, KM, VI)</div>
          </div>
          <select className="input w-auto" value={lang} onChange={(e)=>setLang(e.target.value)}>
            <option value="en">English</option>
            <option value="km">Khmer</option>
            <option value="vi">Vietnamese</option>
          </select>
        </div>
      </div>
    </div>
  )
}