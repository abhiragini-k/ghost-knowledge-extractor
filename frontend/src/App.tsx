import { useState, useEffect } from 'react'
import QueryInterface from './components/QueryInterface'
import MemoryExplorer from './components/MemoryExplorer'
import AuditDashboard from './components/AuditDashboard'
import { BrainCircuit, History, BarChart3, Sparkles } from 'lucide-react'
function App() {
  const [activeTab, setActiveTab] = useState('query')
  const [decisionCount, setDecisionCount] = useState(0)

  useEffect(() => {
    const fetchCount = async () => {
      try {
        const res = await fetch('http://localhost:9000/api/decisions')
        const data = await res.json()
        setDecisionCount(data.length)
      } catch (err) {
        console.error("Failed to fetch decision count", err)
      }
    }
    fetchCount()
    const interval = setInterval(fetchCount, 10000)

    const handleMouseMove = (e: MouseEvent) => {
      document.documentElement.style.setProperty('--mouse-x', `${e.clientX}px`)
      document.documentElement.style.setProperty('--mouse-y', `${e.clientY}px`)
    }
    window.addEventListener('mousemove', handleMouseMove)

    return () => {
      clearInterval(interval)
      window.removeEventListener('mousemove', handleMouseMove)
    }
  }, [])

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-[var(--border-color)] bg-[var(--bg-color)]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BrainCircuit className="text-[var(--primary-accent)]" size={28} />
            <h1 className="text-xl font-bold bg-gradient-to-r from-[#C77DFF] to-[#48CAE4] bg-clip-text text-transparent">
              Ghost Knowledge Extractor
            </h1>
          </div>
          
          <nav className="flex items-center gap-1 relative">
            <button 
              className={`nav-btn ${activeTab === 'query' ? 'active' : ''}`} 
              onClick={() => setActiveTab('query')}
            >
              <Sparkles size={18} />
              Ask Memory
              {activeTab === 'query' && <div className="absolute bottom-[-19px] left-0 right-0 h-[2px] bg-[var(--primary-accent)] rounded-t-full" />}
            </button>
            <button 
              className={`nav-btn ${activeTab === 'explorer' ? 'active' : ''}`} 
              onClick={() => setActiveTab('explorer')}
            >
              <History size={18} />
              Explorer
              {activeTab === 'explorer' && <div className="absolute bottom-[-19px] left-0 right-0 h-[2px] bg-[var(--primary-accent)] rounded-t-full" />}
            </button>
            <button 
              className={`nav-btn ${activeTab === 'audit' ? 'active' : ''}`} 
              onClick={() => setActiveTab('audit')}
            >
              <BarChart3 size={18} />
              Audit
              {activeTab === 'audit' && <div className="absolute bottom-[-19px] left-0 right-0 h-[2px] bg-[var(--primary-accent)] rounded-t-full" />}
            </button>
          </nav>

          <div className="flex items-center gap-3 bg-[var(--surface-color)] border border-[var(--border-color)] px-4 py-1.5 rounded-full">
            <div className="pulse-dot" />
            <span className="text-sm font-semibold text-[var(--text-muted)]">
              {decisionCount} decisions stored
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-6 py-8">
        <div className="stagger-in">
          {activeTab === 'query' && <QueryInterface />}
          {activeTab === 'explorer' && <MemoryExplorer />}
          {activeTab === 'audit' && <AuditDashboard />}
        </div>
      </main>

      <footer className="border-t border-[var(--border-color)] py-8 mt-auto">
        <div className="container mx-auto px-6 flex justify-between items-center text-[var(--text-muted)] text-sm">
          <p>© 2026 Ghost Knowledge Extractor. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-[var(--primary-accent)] transition-colors">Documentation</a>
            <a href="#" className="hover:text-[var(--primary-accent)] transition-colors">Privacy</a>
            <a href="#" className="hover:text-[var(--primary-accent)] transition-colors">Terms</a>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default App
