import { useMemo, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ShieldAlert, ShieldCheck, FileWarning, FileCheck2, Bot, User, ClipboardList } from 'lucide-react'
import cases from '../data/cases.json'
import riskAssessments from '../data/riskAssessments.json'
import documents from '../data/documents.json'
import journey from '../data/journey.json'
import overrides from '../data/overrides.json'
import type { CaseStatus, OnboardingCase, OverrideEntry } from '../data/types'
import { useAuthStore } from '../store/useAuthStore'
import { useCaseStore } from '../store/useCaseStore'
import StatusBadge from '../components/ui/StatusBadge'
import SectionCard from '../components/ui/SectionCard'
import { cn } from '../lib/utils'

type RiskAssessment = {
  riskTier: string
  pep: { flagged: boolean; details: string }
  sanctions: { flagged: boolean; listsChecked: string[]; matches: number; details: string }
  adverseMedia: { flagged: boolean; articlesReviewed: number; details: string }
  networkAnalytics: { relatedEntities: number; summary: string }
}
type DocumentEntry = { docType: string; status: string; extractedFields: Record<string, string>; issues: string[] }
type JourneyStep = { step: number; actor: string; description: string; clientFacingScript: string; regulatoryNote: string; timestamp: string }

const ACTIONS: { action: string; newState: CaseStatus; style: string }[] = [
  { action: 'Approve', newState: 'Approved', style: 'bg-success text-white hover:opacity-90' },
  { action: 'Reject', newState: 'Rejected', style: 'bg-danger text-white hover:opacity-90' },
]

const REASON_CODES = [
  'RISK-REVIEWED-CLEARED',
  'AML-FINDING-UNRESOLVED',
  'DOCUMENT-INCOMPLETE',
  'CLIENT-CONFIRMED-IDENTITY',
  'ESCALATED-COMPLIANCE-REVIEW',
]

export default function CaseDecision() {
  const { caseId } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const isAuditor = location.pathname.startsWith('/auditor')
  const user = useAuthStore((s) => s.user)
  const statusOverrides = useCaseStore((s) => s.statusOverrides)
  const applyDecision = useCaseStore((s) => s.applyDecision)
  const overrideLog = useCaseStore((s) => s.overrideLog)

  const [reasonCode, setReasonCode] = useState('')
  const [pendingAction, setPendingAction] = useState<{ action: string; newState: CaseStatus } | null>(null)

  const baseCase = (cases as OnboardingCase[]).find((c) => c.id === caseId)
  const currentStatus = baseCase ? statusOverrides[baseCase.id] ?? baseCase.status : undefined
  const risk = caseId ? (riskAssessments as Record<string, RiskAssessment>)[caseId] : undefined
  const docs = caseId ? (documents as Record<string, DocumentEntry[]>)[caseId] ?? [] : []
  const steps = caseId ? (journey as Record<string, JourneyStep[]>)[caseId] ?? [] : []

  const history: OverrideEntry[] = useMemo(() => {
    const seed = (overrides as OverrideEntry[]).filter((o) => o.caseId === caseId)
    const live = overrideLog.filter((o) => o.caseId === caseId)
    return [...live, ...seed].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
  }, [caseId, overrideLog])

  const decisionReason = useMemo(() => {
    if (!baseCase || !currentStatus || currentStatus === 'Pending') return null
    if (currentStatus === 'Auto Approved') {
      return `Auto-approved by AI: confidence score ${baseCase.confidenceScore}% cleared the autonomy threshold with a ${baseCase.riskTier.toLowerCase()} risk tier and no PEP, sanctions, or adverse-media flags.`
    }
    const latest = history.find((h) => h.newState === currentStatus)
    if (latest) return `${latest.reasonCode.replace(/-/g, ' ')} — ${latest.newState} by ${latest.user}.`
    return null
  }, [baseCase, currentStatus, history])

  if (!baseCase) {
    return (
      <div>
        <p className="text-sm text-[var(--ink-muted)]">Case not found.</p>
        <button onClick={() => navigate(-1)} className="mt-3 text-sm font-medium text-navy-700">Go back</button>
      </div>
    )
  }

  function confirmAction() {
    if (!pendingAction || !baseCase || !reasonCode) return
    applyDecision({
      caseId: baseCase.id,
      user: user?.name ?? 'Unknown user',
      action: pendingAction.action,
      reasonCode,
      previousState: currentStatus ?? baseCase.status,
      newState: pendingAction.newState,
    })
    setPendingAction(null)
    setReasonCode('')
  }

  return (
    <div>
      <button onClick={() => navigate(-1)} className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-navy-700 hover:underline">
        <ArrowLeft size={16} /> Back
      </button>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[var(--ink)]">{baseCase.clientName}</h1>
          <p className="font-mono text-xs text-[var(--ink-muted)]">{baseCase.id}</p>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge value={baseCase.mode} />
          <StatusBadge value={currentStatus ?? baseCase.status} />
        </div>
      </div>

      {decisionReason && (
        <div className="mb-5 rounded-2xl border border-[var(--border)] bg-navy-50 p-4 text-sm text-navy-800">
          <p className="font-semibold">Reason for {currentStatus}</p>
          <p className="mt-1 text-navy-700">{decisionReason}</p>
        </div>
      )}

      {isAuditor && (
        <div className="mb-5 rounded-2xl border border-navy-200 bg-navy-50 p-4 text-sm text-navy-800">
          <p className="font-semibold">Auditor Replay</p>
          <p className="mt-1 text-navy-700">
            Model version <span className="font-mono">{baseCase.modelVersion}</span> &middot; Confidence score{' '}
            <span className="font-mono">{baseCase.confidenceScore}%</span> &middot; Full rationale and inputs below are read-only.
          </p>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        <SectionCard title="Client Details">
          <dl className="grid grid-cols-2 gap-y-3 text-sm">
            <dt className="text-[var(--ink-muted)]">Segment</dt>
            <dd className="text-[var(--ink)]">{baseCase.segment}</dd>
            <dt className="text-[var(--ink-muted)]">Value Band</dt>
            <dd className="text-[var(--ink)]">{baseCase.valueBand}</dd>
            <dt className="text-[var(--ink-muted)]">Advisor</dt>
            <dd className="text-[var(--ink)]">{baseCase.advisor}</dd>
            <dt className="text-[var(--ink-muted)]">Submitted</dt>
            <dd className="text-[var(--ink)]">{baseCase.createdAt}</dd>
            <dt className="text-[var(--ink-muted)]">Days in Cycle</dt>
            <dd className="text-[var(--ink)]">{baseCase.daysInCycle}</dd>
            <dt className="text-[var(--ink-muted)]">Model Version</dt>
            <dd className="font-mono text-xs text-[var(--ink)]">{baseCase.modelVersion}</dd>
            <dt className="text-[var(--ink-muted)]">Confidence Score</dt>
            <dd className="text-[var(--ink)]">{baseCase.confidenceScore}%</dd>
          </dl>
        </SectionCard>

        <SectionCard title="Risk Assessment" description="PEP, sanctions, and adverse-media screening">
          {risk ? (
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-[var(--ink)]">Overall Risk Tier</span>
                <StatusBadge value={risk.riskTier} />
              </div>
              <RiskRow icon={risk.pep.flagged ? ShieldAlert : ShieldCheck} title="Politically Exposed Person" flagged={risk.pep.flagged} detail={risk.pep.details} />
              <RiskRow
                icon={risk.sanctions.flagged ? ShieldAlert : ShieldCheck}
                title="Sanctions Screening"
                flagged={risk.sanctions.flagged}
                detail={`${risk.sanctions.details} Lists checked: ${risk.sanctions.listsChecked.join(', ')}.`}
              />
              <RiskRow icon={risk.adverseMedia.flagged ? ShieldAlert : ShieldCheck} title="Adverse Media / Negative News" flagged={risk.adverseMedia.flagged} detail={risk.adverseMedia.details} />
              <div className="rounded-lg bg-navy-50 p-3 text-xs text-navy-700">
                <span className="font-semibold">Network Analytics: </span>
                {risk.networkAnalytics.summary}
              </div>
            </div>
          ) : (
            <p className="text-sm text-[var(--ink-muted)]">No risk assessment on record.</p>
          )}
        </SectionCard>

        <SectionCard title="Document Intelligence" description="OCR + LLM extraction results">
          <div className="flex flex-col gap-3">
            {docs.map((d) => (
              <div key={d.docType} className="rounded-lg border border-[var(--border)] p-3">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-sm font-medium text-[var(--ink)]">
                    {d.status === 'verified' ? <FileCheck2 size={16} className="text-success" /> : <FileWarning size={16} className="text-danger" />}
                    {d.docType}
                  </span>
                  <StatusBadge value={d.status} />
                </div>
                {d.issues.length > 0 && (
                  <ul className="mt-2 list-disc pl-5 text-xs text-danger">
                    {d.issues.map((issue) => (
                      <li key={issue}>{issue}</li>
                    ))}
                  </ul>
                )}
                {Object.keys(d.extractedFields).length > 0 && (
                  <p className="mt-2 font-mono text-xs text-[var(--ink-muted)]">
                    {Object.entries(d.extractedFields).map(([k, v]) => `${k}: ${v}`).join(' · ')}
                  </p>
                )}
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Agentic Orchestration" description="Journey timeline with client-facing transparency">
          <ol className="flex flex-col gap-4">
            {steps.map((s) => (
              <li key={s.step} className="relative border-l-2 border-navy-200 pl-4">
                <span className="absolute -left-[9px] top-0 flex h-4 w-4 items-center justify-center rounded-full bg-navy-600 text-white">
                  {s.actor === 'AI' ? <Bot size={10} /> : s.actor === 'Client' ? <User size={10} /> : <ClipboardList size={10} />}
                </span>
                <p className="text-sm font-medium text-[var(--ink)]">{s.description}</p>
                <p className="mt-1 text-xs italic text-[var(--ink-muted)]">Client sees: &ldquo;{s.clientFacingScript}&rdquo;</p>
                <p className="mt-1 text-xs text-navy-700">{s.regulatoryNote}</p>
              </li>
            ))}
          </ol>
        </SectionCard>
      </div>

      {!isAuditor && currentStatus === 'Pending' && (
        <SectionCard title="Decision" description="Approve or reject — an override reason code is required" className="mt-5">
          {!pendingAction ? (
            <div className="flex flex-wrap gap-2">
              {ACTIONS.map((a) => (
                <button
                  key={a.action}
                  type="button"
                  onClick={() => setPendingAction(a)}
                  className={cn('rounded-lg px-4 py-2 text-sm font-semibold transition-colors', a.style)}
                >
                  {a.action}
                </button>
              ))}
            </div>
          ) : (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="flex-1">
                <label className="mb-1 block text-xs font-medium text-[var(--ink-muted)]">Reason code for &ldquo;{pendingAction.action}&rdquo;</label>
                <select
                  value={reasonCode}
                  onChange={(e) => setReasonCode(e.target.value)}
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-navy-500"
                >
                  <option value="">Select a reason code&hellip;</option>
                  {REASON_CODES.map((rc) => (
                    <option key={rc} value={rc}>{rc}</option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                disabled={!reasonCode}
                onClick={confirmAction}
                className="rounded-lg bg-navy-950 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-navy-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Confirm {pendingAction.action}
              </button>
              <button type="button" onClick={() => setPendingAction(null)} className="text-sm font-medium text-[var(--ink-muted)] hover:text-[var(--ink)]">
                Cancel
              </button>
            </div>
          )}
        </SectionCard>
      )}

      <SectionCard title="Override & Decision History" className="mt-5">
        {history.length === 0 ? (
          <p className="text-sm text-[var(--ink-muted)]">No overrides recorded for this case.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {history.map((h, i) => (
              <li key={`${h.timestamp}-${i}`} className="rounded-lg border border-[var(--border)] p-3 text-sm">
                <p className="font-medium text-[var(--ink)]">
                  {h.user} &mdash; {h.action} ({h.previousState} &rarr; {h.newState})
                </p>
                <p className="mt-1 text-xs text-[var(--ink-muted)]">
                  Reason: <span className="font-mono">{h.reasonCode}</span> &middot; {new Date(h.timestamp).toLocaleString()}
                </p>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>
    </div>
  )
}

function RiskRow({ icon: Icon, title, flagged, detail }: { icon: typeof ShieldAlert; title: string; flagged: boolean; detail: string }) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-[var(--border)] p-3">
      <Icon size={18} className={cn('mt-0.5 shrink-0', flagged ? 'text-danger' : 'text-success')} />
      <div>
        <p className="text-sm font-medium text-[var(--ink)]">{title}</p>
        <p className="text-xs text-[var(--ink-muted)]">{detail}</p>
      </div>
    </div>
  )
}
