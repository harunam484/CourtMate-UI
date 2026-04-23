// ═══════════════════════════════════════════════════════════
// DISPUTES PAGE
// ═══════════════════════════════════════════════════════════
function ResolveModal({ dispute, onClose }: { dispute: Dispute; onClose: () => void }) {
  const [resolution, setResolution] = useState<'RESOLVED_RELEASED' | 'RESOLVED_REFUNDED' | 'RESOLVED_PARTIAL'>('RESOLVED_RELEASED');
  const [notes, setNotes] = useState('');
  const { mutate: resolve, isPending } = useResolveDispute();
 
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg bg-[#1a1612] border border-[#2e2820] rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-[#2e2820]">
          <h2 className="text-xl font-bold text-white">Resolve Dispute</h2>
          <p className="text-sm text-[#5a4e42] mt-1">Brief #{dispute.briefId?.slice(0,8)}</p>
        </div>
        <div className="p-6 space-y-4">
          <div className="p-4 bg-[#12100e] rounded-xl">
            <p className="text-xs text-[#5a4e42] mb-1">Dispute Reason</p>
            <p className="text-sm text-[#d4c4b0]">{dispute.reason}</p>
          </div>
          <div>
            <p className="text-xs font-bold tracking-widest text-[#4a3e32] uppercase mb-3">Resolution</p>
            <div className="space-y-2">
              {[
                { key: 'RESOLVED_RELEASED', label: 'Release to Brief Holder', desc: 'Appearance was completed', color: 'emerald' },
                { key: 'RESOLVED_REFUNDED', label: 'Refund to Requester', desc: 'Appearance was not completed', color: 'red' },
                { key: 'RESOLVED_PARTIAL', label: 'Partial Release', desc: 'Split based on circumstances', color: 'amber' },
              ].map(({ key, label, desc, color }) => (
                <button key={key} onClick={() => setResolution(key as any)} className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${resolution === key ? `bg-${color}-500/10 border-${color}-500/30` : 'border-[#2e2820] hover:bg-[#12100e]'}`}>
                  <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${resolution === key ? `border-${color}-400` : 'border-[#3a2e22]'}`}>
                    {resolution === key && <div className={`w-2 h-2 rounded-full bg-${color}-400`} />}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{label}</p>
                    <p className="text-xs text-[#5a4e42]">{desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs font-bold tracking-widest text-[#4a3e32] uppercase mb-2 block">Admin Notes</label>
            <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3} placeholder="Document your decision..." className="w-full bg-[#12100e] border border-[#2e2820] rounded-xl px-4 py-3 text-sm text-white placeholder:text-[#3a2e22] focus:outline-none focus:border-[#c9a84c]/40 resize-none" />
          </div>
        </div>
        <div className="px-6 py-4 border-t border-[#2e2820] flex gap-3">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-[#2e2820] text-sm text-[#6b5d4f] hover:bg-[#12100e]">Cancel</button>
          <button onClick={() => resolve({ id: dispute.id, payload: { resolution, adminNotes: notes } }, { onSuccess: onClose })} disabled={isPending || !notes.trim()} className="flex-1 py-2.5 rounded-xl bg-[#c9a84c]/10 border border-[#c9a84c]/30 text-sm font-bold text-[#c9a84c] hover:bg-[#c9a84c]/20 disabled:opacity-40">
            {isPending ? 'Resolving...' : 'Resolve Dispute'}
          </button>
        </div>
      </div>
    </div>
  );
}
 
export function AdminDisputesPage() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [selected, setSelected] = useState<Dispute | null>(null);
  const { disputes, isLoading } = useAdminDisputes({ page, limit: 12, status: statusFilter || undefined });
  const data = disputes?.data ?? [];
 
  const DISP_STATUS: Record<string, { color: string; bg: string; label: string }> = {
    OPEN:               { color: 'text-red-400',     bg: 'bg-red-500/10 border-red-500/20',         label: 'Open'      },
    UNDER_REVIEW:       { color: 'text-amber-400',   bg: 'bg-amber-500/10 border-amber-500/20',     label: 'Reviewing' },
    RESOLVED_RELEASED:  { color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20', label: 'Released'  },
    RESOLVED_REFUNDED:  { color: 'text-blue-400',    bg: 'bg-blue-500/10 border-blue-500/20',       label: 'Refunded'  },
    RESOLVED_PARTIAL:   { color: 'text-purple-400',  bg: 'bg-purple-500/10 border-purple-500/20',   label: 'Partial'   },
  };
 
  return (
    <div className="min-h-screen bg-[#0f0d0b] text-white">
      <div className="px-8 pt-8 pb-6">
        <div className="flex items-center gap-3 mb-2">
          <AlertTriangle className="w-6 h-6 text-red-400" />
          <h1 className="text-4xl font-bold text-white tracking-tight">Disputes</h1>
        </div>
        <p className="text-[#6b5d4f] text-sm">Escrow dispute queue — {disputes?.total ?? 0} total</p>
      </div>
 
      <div className="px-8 pb-8 space-y-5">
        <div className="flex gap-3">
          {['', 'OPEN', 'UNDER_REVIEW', 'RESOLVED_RELEASED', 'RESOLVED_REFUNDED'].map(s => (
            <button key={s} onClick={() => { setStatusFilter(s); setPage(1); }} className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${statusFilter === s ? 'bg-[#c9a84c]/10 border-[#c9a84c]/30 text-[#c9a84c]' : 'border-[#2e2820] text-[#5a4e42] hover:text-[#8a7a6a]'}`}>
              {s ? DISP_STATUS[s]?.label : 'All'}
            </button>
          ))}
        </div>
 
        {isLoading ? (
          <div className="space-y-3">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-24" />)}</div>
        ) : data.length === 0 ? (
          <div className="py-20 text-center">
            <CheckCircle className="w-12 h-12 text-emerald-500/20 mx-auto mb-3" />
            <p className="text-[#4a3e32] text-sm">No disputes found</p>
          </div>
        ) : (
          <div className="space-y-3">
            {data.map(d => {
              const cfg = DISP_STATUS[d.status] ?? DISP_STATUS.OPEN;
              const isOpen = d.status === 'OPEN' || d.status === 'UNDER_REVIEW';
              return (
                <div key={d.id} className="bg-[#1a1612] border border-[#2e2820] rounded-2xl p-5 hover:border-red-500/20 transition-all">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-xs font-mono text-[#c9a84c]">#{d.id.slice(0,8)}</span>
                        <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${cfg.bg} ${cfg.color}`}>{cfg.label}</span>
                        <span className="text-xs text-[#4a3e32]">Brief #{d.briefId?.slice(0,8)}</span>
                      </div>
                      <p className="text-sm text-[#d4c4b0] mb-1">{d.reason}</p>
                      <p className="text-xs text-[#4a3e32]">Raised by {d.raisedByName} · {new Date(d.createdAt).toLocaleDateString('en-NG', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                    </div>
                    {isOpen && (
                      <button onClick={() => setSelected(d)} className="ml-4 flex items-center gap-2 px-4 py-2 bg-red-500/10 border border-red-500/20 rounded-xl text-xs font-bold text-red-400 hover:bg-red-500/20 transition-colors shrink-0">
                        <Gavel className="w-3.5 h-3.5" /> Resolve
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
 
      {selected && <ResolveModal dispute={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}