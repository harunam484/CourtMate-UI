



const BRIEF_STATUS_CONFIG: Record<string, { color: string; bg: string; label: string }> = {
  OPEN:        { color: 'text-blue-400',    bg: 'bg-blue-500/10 border-blue-500/20',      label: 'Open'        },
  ACCEPTED:    { color: 'text-amber-400',   bg: 'bg-amber-500/10 border-amber-500/20',    label: 'Accepted'    },
  IN_PROGRESS: { color: 'text-purple-400',  bg: 'bg-purple-500/10 border-purple-500/20',  label: 'In Progress' },
  COMPLETED:   { color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20', label: 'Completed'  },
  DISPUTED:    { color: 'text-red-400',     bg: 'bg-red-500/10 border-red-500/20',        label: 'Disputed'    },
  CANCELLED:   { color: 'text-slate-400',   bg: 'bg-slate-500/10 border-slate-500/20',    label: 'Cancelled'   },
};
 
export function AdminBriefsPage() {
  const [query, setQuery] = useState<BriefsQuery>({ page: 1, limit: 15 });
  const [search, setSearch] = useState('');
  const { briefs, isLoading } = useAdminBriefs({ ...query, search: search || undefined });
  const data = briefs?.data ?? [];
 
  return (
    <div className="min-h-screen bg-[#0f0d0b] text-white">
      <div className="px-8 pt-8 pb-6">
        <h1 className="text-4xl font-bold text-white tracking-tight">Brief Connect</h1>
        <p className="text-[#6b5d4f] mt-1 text-sm">{briefs?.total ?? 0} total brief requests</p>
      </div>
 
      <div className="px-8 pb-8 space-y-5">
        <div className="flex gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3.5 top-3 w-4 h-4 text-[#5a4e42]" />
            <input type="text" placeholder="Search briefs..." value={search} onChange={e => { setSearch(e.target.value); setQuery(q => ({...q, page: 1})); }} className="w-full pl-10 pr-4 py-2.5 bg-[#1a1612] border border-[#2e2820] rounded-xl text-sm text-white placeholder:text-[#4a3e32] focus:outline-none focus:border-[#c9a84c]/40" />
          </div>
          <select onChange={e => setQuery(q => ({...q, status: e.target.value as any || undefined, page: 1}))} className="px-4 py-2.5 bg-[#1a1612] border border-[#2e2820] rounded-xl text-sm text-[#8a7a6a] focus:outline-none">
            <option value="">All Status</option>
            {Object.entries(BRIEF_STATUS_CONFIG).map(([k,v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </div>
 
        <div className="bg-[#1a1612] border border-[#2e2820] rounded-2xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#2e2820]">
                {['Brief', 'Requesting Lawyer', 'Holding Lawyer', 'Court', 'Date', 'Fee', 'Status'].map(h => (
                  <th key={h} className="px-5 py-4 text-left text-xs font-bold tracking-widest text-[#4a3e32] uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                [...Array(8)].map((_, i) => (
                  <tr key={i} className="border-b border-[#1e1b17]">
                    {[...Array(7)].map((_, j) => <td key={j} className="px-5 py-4"><Skeleton className="h-4 w-full" /></td>)}
                  </tr>
                ))
              ) : data.length === 0 ? (
                <tr><td colSpan={7} className="px-5 py-16 text-center text-[#4a3e32] text-sm">No briefs found</td></tr>
              ) : data.map(b => {
                const cfg = BRIEF_STATUS_CONFIG[b.status] ?? BRIEF_STATUS_CONFIG.OPEN;
                return (
                  <tr key={b.id} className="border-b border-[#1e1b17] hover:bg-[#12100e] transition-colors">
                    <td className="px-5 py-4">
                      <p className="text-xs font-mono text-[#c9a84c]">#{b.id.slice(0,8)}</p>
                      <p className="text-xs text-[#5a4e42]">{b.appearanceType}</p>
                    </td>
                    <td className="px-5 py-4 text-sm text-[#d4c4b0]">{b.requestingLawyerName}</td>
                    <td className="px-5 py-4 text-sm text-[#8a7a6a]">{b.holdingLawyerName ?? <span className="text-[#3a2e22] italic">Unassigned</span>}</td>
                    <td className="px-5 py-4">
                      <p className="text-xs text-[#d4c4b0]">{b.court}</p>
                      <p className="text-xs text-[#5a4e42]">{b.location}</p>
                    </td>
                    <td className="px-5 py-4 text-xs text-[#5a4e42]">{new Date(b.appearanceDate).toLocaleDateString('en-NG', { month: 'short', day: 'numeric' })}</td>
                    <td className="px-5 py-4 text-sm font-semibold text-[#c9a84c]">{fmt(b.agreedFee)}</td>
                    <td className="px-5 py-4">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${cfg.bg} ${cfg.color}`}>{cfg.label}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {(briefs?.totalPages ?? 0) > 1 && (
            <div className="px-5 py-4 border-t border-[#2e2820] flex items-center justify-between">
              <span className="text-xs text-[#4a3e32]">Page {query.page} of {briefs?.totalPages}</span>
              <div className="flex gap-2">
                <button onClick={() => setQuery(q => ({...q, page: Math.max(1,(q.page??1)-1)}))} disabled={(query.page??1)<=1} className="p-2 rounded-lg border border-[#2e2820] hover:bg-[#12100e] disabled:opacity-30"><ChevronLeft className="w-4 h-4 text-[#8a7a6a]" /></button>
                <button onClick={() => setQuery(q => ({...q, page: Math.min(briefs?.totalPages??1,(q.page??1)+1)}))} disabled={(query.page??1)>=(briefs?.totalPages??1)} className="p-2 rounded-lg border border-[#2e2820] hover:bg-[#12100e] disabled:opacity-30"><ChevronRight className="w-4 h-4 text-[#8a7a6a]" /></button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
