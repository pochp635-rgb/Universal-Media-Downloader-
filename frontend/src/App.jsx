import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import './index.css'

import Home from './pages/Home'
import Queue from './pages/Queue'
import History from './pages/History'
import Settings from './pages/Settings'

function Header({ theme, setTheme, lang, setLang }) {
  useEffect(() => {
    const root = document.documentElement
    if (theme === 'dark') root.classList.add('dark')
    else root.classList.remove('dark')
  }, [theme])

  return (
    <header className="sticky top-0 z-30 bg-white/70 dark:bg-slate-900/70 backdrop-blur border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-brand/10 flex items-center justify-center">
            <span className="text-brand font-bold">UMD</span>
          </div>
          <span className="font-semibold text-lg">Universal Media Downloader</span>
        </div>
        <nav className="flex items-center gap-2">
          <NavLink to="/" className={({isActive}) => `btn btn-outline ${isActive ? 'bg-slate-100 dark:bg-slate-800' : ''}`}>Home</NavLink>
          <NavLink to="/queue" className={({isActive}) => `btn btn-outline ${isActive ? 'bg-slate-100 dark:bg-slate-800' : ''}`}>Queue</NavLink>
          <NavLink to="/history" className={({isActive}) => `btn btn-outline ${isActive ? 'bg-slate-100 dark:bg-slate-800' : ''}`}>History</NavLink>
          <NavLink to="/settings" className={({isActive}) => `btn btn-outline ${isActive ? 'bg-slate-100 dark:bg-slate-800' : ''}`}>Settings</NavLink>
          <div className="h-6 w-px bg-slate-200 dark:bg-slate-700 mx-2"/>
          <button className="btn btn-outline" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? 'Light' : 'Dark'}</button>
          <select className="input w-auto" value={lang} onChange={(e)=>setLang(e.target.value)}>
            <option value="en">EN</option>
            <option value="km">KM</option>
            <option value="vi">VI</option>
          </select>
        </nav>
      </div>
    </header>
  )
}

function Footer() {
  return (
    <footer className="mt-10 border-t border-slate-200 dark:border-slate-800">
      <div className="max-w-6xl mx-auto px-4 py-6 text-sm text-slate-500 flex items-center justify-between">
        <span>© {new Date().getFullYear()} Universal Media Downloader</span>
        <div className="flex gap-4">
          <a className="hover:text-brand" href="#">Contact</a>
          <a className="hover:text-brand" href="#">Credits</a>
          <a className="hover:text-brand" href="#">Privacy</a>
        </div>
      </div>
    </footer>
  )
}

function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('umd-theme') || 'light')
  const [lang, setLang] = useState(() => localStorage.getItem('umd-lang') || 'en')

  useEffect(() => { localStorage.setItem('umd-theme', theme) }, [theme])
  useEffect(() => { localStorage.setItem('umd-lang', lang) }, [lang])

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-soft-gradient dark:bg-soft-gradient-dark">
        <Header theme={theme} setTheme={setTheme} lang={lang} setLang={setLang} />
        <main className="max-w-6xl mx-auto px-4 py-6">
          <Routes>
            <Route path="/" element={<Home lang={lang} />} />
            <Route path="/queue" element={<Queue lang={lang} />} />
            <Route path="/history" element={<History lang={lang} />} />
            <Route path="/settings" element={<Settings theme={theme} setTheme={setTheme} lang={lang} setLang={setLang} />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  )
}

export default App