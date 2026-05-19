import { useEffect, useState } from 'react';
import { DecisionCard } from './DecisionCard';
import { Search, Filter, SortAsc } from 'lucide-react';
import type { DecisionRecord, Category, Confidence } from '@/lib/mockData';

const mapBackendToRecord = (backendData: any): DecisionRecord => {
  let people = ["US"];
  try {
    if (backendData.people_involved) {
      people = typeof backendData.people_involved === 'string' ? JSON.parse(backendData.people_involved) : backendData.people_involved;
    }
  } catch (e) {}

  let categoryRaw = backendData.category?.toLowerCase() || 'database';
  if (categoryRaw === 'api_design') categoryRaw = 'api';
  
  return {
    id: backendData.id || `DEC-${Math.floor(Math.random()*1000)}`,
    category: categoryRaw as Category,
    confidence: (backendData.confidence?.toLowerCase() || 'moderate') as Confidence,
    decision: backendData.decision || backendData.decision_text || '',
    rationale: backendData.rationale || '',
    people,
    date: backendData.decided_at ? new Date(backendData.decided_at).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
    slack_url: backendData.slack_thread_link || '#',
    references: backendData.references || 0,
  }
}

const MemoryExplorer = () => {
  const [decisions, setDecisions] = useState<any[]>([]);
  const [filter, setFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('Newest');

  const categories = ['All', 'ARCHITECTURAL', 'DATABASE', 'API_DESIGN', 'INFRASTRUCTURE', 'PROCESS', 'SECURITY'];

  useEffect(() => {
    const fetchDecisions = async () => {
      try {
        const res = await fetch('http://localhost:9000/api/decisions');
        const data = await res.json();
        setDecisions(data);
      } catch (e) {
        console.error(e);
      }
    };
    fetchDecisions();
  }, []);

  const filteredDecisions = decisions
    .filter(d => filter === 'All' || d.category === filter)
    .filter(d => (d.decision_text || d.decision || '').toLowerCase().includes(searchTerm.toLowerCase()) || (d.rationale || '').toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === 'Newest') return new Date(b.decided_at).getTime() - new Date(a.decided_at).getTime();
      if (sortBy === 'Most confident') {
        const priority: Record<string, number> = { EXPLICIT: 3, STRONG: 2, MODERATE: 1, WEAK: 0 };
        return (priority[b.confidence] || 0) - (priority[a.confidence] || 0);
      }
      return 0;
    });

  return (
    <div className="space-y-8 stagger-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h3 className="text-2xl font-bold flex items-center gap-2">
            Memory Explorer 
            <span className="text-sm font-normal text-[var(--text-muted)] bg-[var(--surface-color)] px-2 py-0.5 rounded border border-[var(--border-color)]">
              {decisions.length} decisions captured
            </span>
          </h3>
          <p className="text-[var(--text-muted)] text-sm mt-1">Audit and browse your team's institutional knowledge.</p>
        </div>

        <div className="flex flex-wrap items-center gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:flex-none md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={16} />
            <input 
              type="text" 
              placeholder="Search local bank..."
              className="input-field w-full pl-10 py-2 text-sm rounded-lg"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2 bg-[var(--surface-color)] border border-[var(--border-color)] px-3 py-2 rounded-lg text-sm">
            <SortAsc size={16} className="text-[var(--text-muted)]" />
            <select 
              className="bg-transparent outline-none text-[var(--text-primary)]"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="Newest">Newest first</option>
              <option value="Most confident">Most confident</option>
            </select>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-all duration-200 ${
              filter === cat 
                ? 'bg-[var(--primary-accent)] border-[var(--primary-accent)] text-[var(--bg-color)]' 
                : 'bg-[var(--surface-color)] border-[var(--border-color)] text-[var(--text-muted)] hover:border-[var(--primary-accent)]'
            }`}
          >
            {cat === 'API_DESIGN' ? 'API' : cat.charAt(0) + cat.slice(1).toLowerCase().replace('_', ' ')}
          </button>
        ))}
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredDecisions.map((d, i) => (
          <DecisionCard key={i} d={mapBackendToRecord(d)} index={i} />
        ))}
      </div>

      {filteredDecisions.length === 0 && (
        <div className="flex flex-col items-center justify-center py-24 text-[var(--text-muted)]">
          <Filter size={48} className="mb-4 opacity-20" />
          <p>No decisions found matching your filters.</p>
        </div>
      )}
    </div>
  );
};

export default MemoryExplorer;
