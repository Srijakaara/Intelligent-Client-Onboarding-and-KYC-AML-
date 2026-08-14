import { Link } from 'react-router-dom'
import { Area, AreaChart, ResponsiveContainer } from 'recharts'
import { FileSearch, ShieldAlert, Workflow, Database, ArrowRight, Globe, Mail, Phone } from 'lucide-react'
import epics from '../data/epics.json'

const pillarIcons = [FileSearch, ShieldAlert, Workflow, Database]

const coverageTrend = [
  { period: 'W1', value: 8 },
  { period: 'W3', value: 22 },
  { period: 'W5', value: 41 },
  { period: 'W7', value: 63 },
  { period: 'W9', value: 82 },
  { period: 'W10', value: 96 },
]

const dataResources = [
  { title: 'Client-Submitted Docs', description: 'PAN, Aadhaar, passport, and company filings ingested and normalised to canonical form.' },
  { title: 'Sanctions & PEP Lists', description: 'OFAC, UN, EU, and domestic watchlists screened against every applicant in real time.' },
  { title: 'Corporate Filings (MCA)', description: 'Beneficial-ownership and entity structure resolved for UHNI and corporate onboarding.' },
]

export default function Home() {
  return (
    <div className="min-h-screen bg-[var(--surface-muted)]">
      <header className="sticky top-0 z-20 border-b border-[var(--border)] bg-[var(--surface)]/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-950 font-mono text-sm font-bold text-white">A</div>
            <span className="text-sm font-semibold text-[var(--ink)]">Aurum · Intelligent Onboarding &amp; KYC AML</span>
          </div>
          <Link
            to="/login"
            className="rounded-lg bg-navy-950 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-navy-800"
          >
            Sign In
          </Link>
        </div>
      </header>

      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 md:grid-cols-2 md:items-center">
        <div>
          <p className="mb-3 inline-flex items-center rounded-full bg-navy-100 px-3 py-1 text-xs font-semibold text-navy-700">
            Kaara Compounding Build · HYP-WM-002
          </p>
          <h1 className="text-4xl font-bold leading-tight text-[var(--ink)] sm:text-5xl">
            Client onboarding &amp; KYC/AML,<br /> from 10 days to 3.
          </h1>
          <p className="mt-4 text-lg text-[var(--ink-muted)]">
            Aurum&rsquo;s HNI onboarding averages 8&ndash;12 days with client abandonment at 18%. Kaara&rsquo;s AI-native
            platform compounds every document, decision, and regulatory finding into faster, cleaner onboarding &mdash;
            with a human always in the loop.
          </p>
          <div className="mt-6 flex gap-3">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-lg bg-navy-950 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-navy-800"
            >
              Enter Prototype <ArrowRight size={16} />
            </Link>
          </div>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
          <p className="text-sm font-semibold text-[var(--ink)]">Compounding Memory Coverage</p>
          <p className="text-xs text-[var(--ink-muted)]">Share of onboarding journeys enriching the shared memory layer, week over week</p>
          <div className="mt-4 h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={coverageTrend}>
                <defs>
                  <linearGradient id="homeCoverage" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-navy-500)" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="var(--color-navy-500)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="value" stroke="var(--color-navy-600)" strokeWidth={2} fill="url(#homeCoverage)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <h2 className="text-xl font-semibold text-[var(--ink)]">Four solution pillars, one shared memory</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {epics.map((epic, idx) => {
            const Icon = pillarIcons[idx % pillarIcons.length]
            return (
              <div key={epic.id} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-navy-100 text-navy-700">
                  <Icon size={20} />
                </div>
                <h3 className="text-sm font-semibold text-[var(--ink)]">{epic.title}</h3>
                <p className="mt-1 text-sm text-[var(--ink-muted)]">{epic.capability}</p>
              </div>
            )
          })}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <h2 className="text-xl font-semibold text-[var(--ink)]">Data resources in scope</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {dataResources.map((r) => (
            <div key={r.title} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
              <h3 className="text-sm font-semibold text-[var(--ink)]">{r.title}</h3>
              <p className="mt-1 text-sm text-[var(--ink-muted)]">{r.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-navy-950 py-14 text-white">
        <div className="mx-auto max-w-6xl px-4 text-center sm:px-6">
          <h2 className="text-2xl font-bold">See the POC workbench, auditor console, and executive dashboard</h2>
          <p className="mx-auto mt-2 max-w-2xl text-navy-200">
            Sign in with any of the four demo roles to explore the operational, governance, and executive views.
          </p>
          <Link
            to="/login"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-navy-950 transition-colors hover:bg-navy-50"
          >
            Sign In <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <footer className="border-t border-[var(--border)] bg-[var(--surface)] py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy-950 font-mono text-xs font-bold text-white">A</div>
            <span className="text-sm font-medium text-[var(--ink)]">Aurum Wealth Advisors</span>
          </div>
          <p className="text-xs text-[var(--ink-muted)]">&copy; 2026 Kaara AI Use Case Build Factory. Confidential prototype.</p>
          <div className="flex gap-3 text-[var(--ink-muted)]">
            <Globe size={16} />
            <Mail size={16} />
            <Phone size={16} />
          </div>
        </div>
      </footer>
    </div>
  )
}
