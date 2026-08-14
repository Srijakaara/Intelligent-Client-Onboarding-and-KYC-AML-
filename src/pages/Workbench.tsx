import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Clock, CheckCircle2, XCircle, AlertTriangle, Zap } from 'lucide-react'
import cases from '../data/cases.json'
import type { CaseStatus, OnboardingCase } from '../data/types'
import { useCaseStore } from '../store/useCaseStore'
import StatusBadge from '../components/ui/StatusBadge'
import { cn } from '../lib/utils'

const STATUS_FILTERS: { status: CaseStatus | 'All'; label: string; icon: typeof Clock }[] = [
  { status: 'All', label: 'All Cases', icon: Zap },
  { status: 'Pending', label: 'Pending (HITL)', icon: Clock },
  { status: 'Auto Approved', label: 'Auto Approved', icon: CheckCircle2 },
  { status: 'Approved', label: 'Approved', icon: CheckCircle2 },
  { status: 'Exception', label: 'Exception', icon: AlertTriangle },
  { status: 'Rejected', label: 'Rejected', icon: XCircle },
]

export default function Workbench() {
  const navigate = useNavigate()
  const [statusFilter, setStatusFilter] = useState<CaseStatus | 'All'>('All')
  const statusOverrides = useCaseStore((s) => s.statusOverrides)

  const resolvedCases: OnboardingCase[] = useMemo(
    () => (cases as OnboardingCase[]).map((c) => ({ ...c, status: statusOverrides[c.id] ?? c.status })),
    [statusOverrides],
  )

  const counts = useMemo(() => {
    const map: Record<string, number> = { All: resolvedCases.length }
    for (const c of resolvedCases) map[c.status] = (map[c.status] ?? 0) + 1
    return map
  }, [resolvedCases])

  const filtered = statusFilter === 'All' ? resolvedCases : resolvedCases.filter((c) => c.status === statusFilter)

  return (
    <div>
      <h1 className="text-xl font-bold text-[var(--ink)]">Operational Workbench</h1>
      <p className="mt-1 text-sm text-[var(--ink-muted)]">Work-queue, rationale view, and approve / edit / reject on every onboarding case.</p>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {STATUS_FILTERS.map(({ status, label, icon: Icon }) => (
          <button
            key={status}
            type="button"
            onClick={() => setStatusFilter(status)}
            className={cn(
              'flex flex-col items-start rounded-2xl border p-4 text-left shadow-sm transition-colors',
              statusFilter === status ? 'border-navy-600 bg-navy-50' : 'border-[var(--border)] bg-[var(--surface)] hover:border-navy-300',
            )}
          >
            <Icon size={18} className="mb-2 text-navy-700" />
            <span className="font-mono text-xl font-bold text-[var(--ink)]">{counts[status] ?? 0}</span>
            <span className="text-xs text-[var(--ink-muted)]">{label}</span>
          </button>
        ))}
      </div>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--border)] text-xs uppercase tracking-wide text-[var(--ink-muted)]">
              <th className="px-4 py-3">Case</th>
              <th className="px-4 py-3">Client</th>
              <th className="px-4 py-3">Segment</th>
              <th className="px-4 py-3">Mode</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Days</th>
              <th className="px-4 py-3">Created</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => (
              <tr
                key={c.id}
                onClick={() => navigate(`/workbench/${c.id}`)}
                className="cursor-pointer border-b border-[var(--border)] last:border-0 hover:bg-navy-50"
              >
                <td className="px-4 py-3 font-mono text-xs text-[var(--ink)]">{c.id}</td>
                <td className="px-4 py-3 font-medium text-[var(--ink)]">{c.clientName}</td>
                <td className="px-4 py-3 text-[var(--ink-muted)]">{c.segment} &middot; {c.valueBand}</td>
                <td className="px-4 py-3"><StatusBadge value={c.mode} /></td>
                <td className="px-4 py-3"><StatusBadge value={c.status} /></td>
                <td className="px-4 py-3 text-[var(--ink-muted)]">{c.daysInCycle}</td>
                <td className="px-4 py-3 text-[var(--ink-muted)]">{c.createdAt}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
