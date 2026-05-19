import { useState, useEffect, type FormEvent } from 'react';
import { Search, Loader2, Sparkles, Send } from 'lucide-react';
import { DecisionCard } from './DecisionCard';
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

const QueryInterface = () => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<any>(null);
  const [displayText, setDisplayText] = useState('');

  const suggestedQueries = [
    "What database did we choose?",
    "Why UUID over auto-increment?",
    "What is our API versioning strategy?",
    "Who decided the auth approach?"
  ];

  const handleQuery = async (e?: FormEvent, customQuery?: string) => {
    if (e) e.preventDefault();
    const activeQuery = customQuery || query;
    if (!activeQuery) return;

    setLoading(true);
    setResponse(null);
    setDisplayText('');
    
    try {
      const res = await fetch('http://localhost:9000/api/query', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': 'test_api_key_for_demo'
        },
        body: JSON.stringify({ query: activeQuery, top_k: 5 })
      });
      const data = await res.json();
      setResponse(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (response?.synthesis && displayText.length < response.synthesis.length) {
      const timeout = setTimeout(() => {
        setDisplayText(response.synthesis.slice(0, displayText.length + 1));
      }, 20);
      return () => clearTimeout(timeout);
    }
  }, [response, displayText]);

  return (
    <div className="max-w-4xl mx-auto py-12 space-y-12">
      <div className="text-center space-y-4">
        <h2 className="text-4xl md:text-5xl font-bold tracking-tight">
          Ask the brain your team never had
        </h2>
        <p className="text-[var(--text-muted)] text-lg">
          Every Slack decision. Instantly recalled.
        </p>
      </div>

      <div className="space-y-6">
        <form onSubmit={handleQuery} className="relative group">
          <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none">
            <Search className="text-[var(--text-muted)] group-focus-within:text-[var(--primary-accent)] transition-colors" size={24} />
          </div>
          <input
            type="text"
            className="input-field w-full pl-14 pr-32 text-lg h-16 shadow-2xl"
            placeholder="Search decisions, rationales, and architectural patterns..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="absolute inset-y-2 right-2 flex items-center">
            <button 
              type="submit" 
              disabled={loading || !query}
              className="btn-gradient h-full flex items-center gap-2"
            >
              {loading ? <Loader2 className="animate-spin" size={20} /> : <><Send size={20} /> Ask</>}
            </button>
          </div>
        </form>

        <div className="flex flex-wrap justify-center gap-3">
          {suggestedQueries.map((q, i) => (
            <button
              key={i}
              onClick={() => { setQuery(q); handleQuery(undefined, q); }}
              className="px-4 py-2 rounded-full border border-[var(--border-color)] bg-[var(--surface-color)]/50 text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--primary-accent)] hover:shadow-[0_0_10px_rgba(199,125,255,0.2)] hover:-translate-y-0.5 transition-all duration-300"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {loading && !response && (
        <div className="flex flex-col items-center justify-center py-12 space-y-4">
          <div className="pulse-dot w-12 h-12" />
          <p className="text-[var(--text-muted)] animate-pulse">Scanning agentic memory banks...</p>
        </div>
      )}

      {response && (
        <div className="space-y-8 stagger-in">
          <div className="card p-8 border-l-4 border-l-[var(--primary-accent)] shadow-2xl">
            <div className="flex items-center gap-2 mb-6 text-[var(--primary-accent)]">
              <Sparkles size={20} />
              <h3 className="font-bold uppercase tracking-wider text-sm">Synthesis</h3>
            </div>
            <div className={`text-xl leading-relaxed whitespace-pre-wrap ${displayText.length < response.synthesis.length ? 'typewriter-cursor' : ''}`}>
              {displayText}
            </div>
            <div className="mt-8 pt-6 border-t border-[var(--border-color)] flex gap-6 text-[var(--text-muted)] mono text-xs uppercase">
              <div className="flex flex-col gap-1">
                <span>Latency</span>
                <span className="text-[var(--text-primary)]">{response.query_latency_ms.toFixed(0)}ms</span>
              </div>
              <div className="flex flex-col gap-1">
                <span>Model</span>
                <span className="text-[var(--text-primary)]">{response.model_used}</span>
              </div>
              <div className="flex flex-col gap-1">
                <span>Estimated Cost</span>
                <span className="text-[var(--success-color)]">${response.cost_usd.toFixed(4)}</span>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <h4 className="text-xl font-bold flex items-center gap-2">
              Sources <span className="text-[var(--text-muted)] font-normal text-sm bg-[var(--surface-color)] px-2 py-0.5 rounded border border-[var(--border-color)]">{response.sources.length}</span>
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {response.sources.map((source: any, i: number) => (
                <DecisionCard key={i} d={mapBackendToRecord(source)} index={i} />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QueryInterface;
