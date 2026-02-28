import { useState, useEffect } from 'react'

function Header({ title }) {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? 'py-3 bg-[var(--bg-primary)]/95 backdrop-blur-md shadow-editorial border-b border-[var(--border-subtle)]' : 'py-5 bg-transparent'}`}>
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4 opacity-0 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            <div className="relative w-12 h-12 group">
              <div className="absolute inset-0 rounded-full border-2 border-[var(--accent-forest)]/20" />
              <div className="absolute inset-1.5 bg-[var(--bg-card)] rounded-full shadow-sm flex items-center justify-center">
                <svg className="w-5 h-5 text-[var(--accent-forest)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-[var(--accent-terracotta)] rounded-full opacity-80" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-semibold text-[var(--text-primary)]">{title || 'Data Dive'}</h1>
              <p className="text-[11px] text-[var(--text-tertiary)] font-medium tracking-[0.15em] uppercase mt-0.5">分析报告</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header
