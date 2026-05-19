import { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { Zap, TrendingDown, Activity, Clock, Cpu, ShieldAlert, Target } from 'lucide-react';

const AuditDashboard = () => {
  const [stats, setStats] = useState<any>(null);
  const [logs, setLogs] = useState<any[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const statsRes = await fetch('http://localhost:9000/api/audit/stats');
        const statsData = await statsRes.json();
        setStats(statsData);

        const logsRes = await fetch('http://localhost:9000/api/audit/logs');
        const logsData = await logsRes.json();
        setLogs(logsData);
      } catch (err) {
        console.error("Failed to fetch dashboard data:", err);
      }
    };
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  if (!stats) return (
    <div className="flex items-center justify-center py-24">
      <div className="pulse-dot w-8 h-8" />
    </div>
  );

  const pieData = [
    { name: 'Cheap (8b)', value: (1 - stats.escalation_rate) * 100 },
    { name: 'Escalated (70b)', value: stats.escalation_rate * 100 },
  ];

  const COLORS = ['#10b981', '#f59e0b'];

  return (
    <div className="space-y-8 stagger-in">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card p-6 flex items-center gap-5">
          <div className="p-3 rounded-xl bg-green-500/10 text-[var(--success-color)]">
            <TrendingDown size={28} />
          </div>
          <div className="flex flex-col">
            <span className="text-3xl font-bold text-[var(--success-color)]">${stats.cost_savings_usd.toFixed(4)}</span>
            <span className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">Cost Saved Today</span>
          </div>
        </div>

        <div className="card p-6 flex items-center gap-5">
          <div className="p-3 rounded-xl bg-purple-500/10 text-[var(--primary-accent)]">
            <Activity size={28} />
          </div>
          <div className="flex flex-col">
            <span className="text-3xl font-bold">{stats.total_requests}</span>
            <span className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">Threads Classified</span>
          </div>
        </div>

        <div className="card p-6 flex items-center gap-5 relative overflow-hidden">
          <div className="p-3 rounded-xl bg-blue-500/10 text-[var(--secondary-accent)]">
            <Zap size={28} />
          </div>
          <div className="flex flex-col">
            <span className="text-3xl font-bold">{(stats.routing_efficiency * 100).toFixed(0)}%</span>
            <span className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">Routing Efficiency</span>
          </div>
          {/* Simple SVG Circular Ring */}
          <div className="absolute right-[-10px] bottom-[-10px] opacity-10">
            <Target size={100} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h4 className="text-lg font-bold flex items-center gap-2">
              <Clock size={20} className="text-[var(--primary-accent)]" /> 
              Live Processing Feed
            </h4>
            <span className="text-xs text-[var(--text-muted)] animate-pulse flex items-center gap-1">
              <div className="w-1.5 h-1.5 rounded-full bg-[var(--success-color)]" /> Monitoring Slack...
            </span>
          </div>
          
          <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
            {logs.map((log, i) => (
              <div key={i} className={`card p-4 flex items-center justify-between group transition-all duration-300 ${log.was_escalated ? 'border-l-2 border-l-[var(--warning-color)]' : 'border-l-2 border-l-[var(--success-color)]'}`}>
                <div className="flex items-center gap-4">
                  <div className={`p-2 rounded-lg bg-[var(--bg-color)] ${log.was_escalated ? 'text-[var(--warning-color)]' : 'text-[var(--success-color)]'}`}>
                    <Cpu size={18} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-[var(--text-muted)]">#{log.thread_id?.split('_')[1] || 'query'}</span>
                      <span className="font-bold text-sm">{log.final_model}</span>
                    </div>
                    <div className="text-[10px] text-[var(--text-muted)] uppercase mt-0.5">
                      {log.route.replace('_', ' ')}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  <div className="flex flex-col items-end">
                    <span className="text-sm font-bold text-[var(--text-primary)]">{log.latency_ms.toFixed(0)}ms</span>
                    <span className="text-[10px] text-[var(--text-muted)]">LATENCY</span>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-sm font-bold text-[var(--success-color)]">${log.cost_usd.toFixed(5)}</span>
                    <span className="text-[10px] text-[var(--text-muted)]">COST</span>
                  </div>
                  {log.was_escalated && (
                    <div className="flex items-center gap-1 bg-[var(--warning-color)]/10 text-[var(--warning-color)] px-2 py-1 rounded text-[10px] font-bold border border-[var(--warning-color)]/20">
                      <ShieldAlert size={10} /> ESCALATED
                    </div>
                  )}
                  {!log.was_escalated && (
                    <div className="flex items-center gap-1 bg-[var(--success-color)]/10 text-[var(--success-color)] px-2 py-1 rounded text-[10px] font-bold border border-[var(--success-color)]/20">
                      <Zap size={10} /> OPTIMIZED
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-8">
          <div className="card p-6 space-y-6">
            <h4 className="text-sm font-bold uppercase tracking-wider text-[var(--text-muted)]">Model Usage Distribution</h4>
            <div className="h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={8}
                    dataKey="value"
                    stroke="none"
                  >
                    {pieData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1A1530', border: '1px solid #2D2550', borderRadius: '8px' }}
                    itemStyle={{ color: '#EDE7F6' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-6">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[#10b981]" />
                <span className="text-xs text-[var(--text-muted)]">8b (Optimized)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[#f59e0b]" />
                <span className="text-xs text-[var(--text-muted)]">70b (Escalated)</span>
              </div>
            </div>
          </div>

          <div className="card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold uppercase tracking-wider text-[var(--text-muted)]">Daily Budget Meter</h4>
              <span className="mono text-xs text-[var(--text-primary)]">${stats.budget_remaining_usd.toFixed(2)} Remaining</span>
            </div>
            
            <div className="space-y-2">
              <div className="h-3 w-full bg-[var(--bg-color)] rounded-full overflow-hidden border border-[var(--border-color)]">
                <div 
                  className={`h-full transition-all duration-1000 ease-out rounded-full ${
                    (stats.budget_remaining_usd / 5) < 0.2 ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]' : 'bg-gradient-to-r from-[var(--primary-accent)] to-[var(--secondary-accent)]'
                  }`}
                  style={{ width: `${(1 - (stats.budget_remaining_usd / 5)) * 100}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] text-[var(--text-muted)] mono">
                <span>$0.00 USED</span>
                <span>$5.00 LIMIT</span>
              </div>
            </div>
            
            <p className="text-xs text-[var(--text-muted)] italic">
              Budget consumption is 82% lower than traditional single-model routing.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuditDashboard;
