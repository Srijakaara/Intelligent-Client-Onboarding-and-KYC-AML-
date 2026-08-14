import { useState } from 'react'
import usersSeed from '../data/users.json'
import epics from '../data/epics.json'
import autonomyConfigSeed from '../data/autonomyConfig.json'
import releaseGates from '../data/releaseGates.json'
import integrationsSeed from '../data/integrations.json'
import SectionCard from '../components/ui/SectionCard'
import StatusBadge from '../components/ui/StatusBadge'
import { cn } from '../lib/utils'

interface AdminUser {
  id: string
  name: string
  email: string
  roleLabel: string
  active: boolean
}

export default function Admin() {
  const [users, setUsers] = useState<AdminUser[]>(usersSeed.map((u) => ({ id: u.id, name: u.name, email: u.email, roleLabel: u.roleLabel, active: true })))
  const [autonomyConfig, setAutonomyConfig] = useState(autonomyConfigSeed)
  const [integrations] = useState(integrationsSeed)
  const [showAddForm, setShowAddForm] = useState(false)
  const [newUser, setNewUser] = useState({ name: '', email: '', roleLabel: '' })

  function toggleUser(id: string) {
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, active: !u.active } : u)))
  }

  function addUser() {
    if (!newUser.name.trim() || !newUser.email.trim() || !newUser.roleLabel.trim()) return
    setUsers((prev) => [
      ...prev,
      { id: `usr-${Date.now()}`, name: newUser.name.trim(), email: newUser.email.trim(), roleLabel: newUser.roleLabel.trim(), active: true },
    ])
    setNewUser({ name: '', email: '', roleLabel: '' })
    setShowAddForm(false)
  }

  function updateThreshold(id: string, value: number) {
    setAutonomyConfig((prev) => prev.map((c) => (c.id === id ? { ...c, confidenceThreshold: value } : c)))
  }

  function toggleAutoApproval(id: string) {
    setAutonomyConfig((prev) => prev.map((c) => (c.id === id ? { ...c, autoApprovalEnabled: !c.autoApprovalEnabled } : c)))
  }

  return (
    <div>
      <h1 className="text-xl font-bold text-[var(--ink)]">Admin Console</h1>
      <p className="mt-1 text-sm text-[var(--ink-muted)]">Roles, autonomy envelopes, integration management, and release gates.</p>

      <div className="mt-5 grid gap-5">
        <SectionCard
          title="Users & Roles"
          action={
            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className="shrink-0 rounded-md bg-navy-950 px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy-900"
            >
              {showAddForm ? 'Cancel' : '+ Add User & Role'}
            </button>
          }
        >
          {showAddForm && (
            <div className="mb-4 flex flex-wrap items-end gap-3 rounded-lg border border-[var(--border)] bg-navy-50 p-3">
              <label className="flex flex-col gap-1 text-xs text-[var(--ink-muted)]">
                Name
                <input
                  type="text"
                  value={newUser.name}
                  onChange={(e) => setNewUser((prev) => ({ ...prev, name: e.target.value }))}
                  className="w-40 rounded-md border border-[var(--border)] px-2 py-1 text-sm text-[var(--ink)]"
                />
              </label>
              <label className="flex flex-col gap-1 text-xs text-[var(--ink-muted)]">
                Email
                <input
                  type="email"
                  value={newUser.email}
                  onChange={(e) => setNewUser((prev) => ({ ...prev, email: e.target.value }))}
                  className="w-48 rounded-md border border-[var(--border)] px-2 py-1 text-sm text-[var(--ink)]"
                />
              </label>
              <label className="flex flex-col gap-1 text-xs text-[var(--ink-muted)]">
                Role
                <input
                  type="text"
                  value={newUser.roleLabel}
                  onChange={(e) => setNewUser((prev) => ({ ...prev, roleLabel: e.target.value }))}
                  placeholder="e.g. Auditor Console"
                  className="w-44 rounded-md border border-[var(--border)] px-2 py-1 text-sm text-[var(--ink)]"
                />
              </label>
              <button
                type="button"
                onClick={addUser}
                className="rounded-md bg-navy-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy-700"
              >
                Add
              </button>
            </div>
          )}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] text-xs uppercase tracking-wide text-[var(--ink-muted)]">
                  <th className="py-2 pr-4">Name</th>
                  <th className="py-2 pr-4">Email</th>
                  <th className="py-2 pr-4">Role</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 pr-4">Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-[var(--border)] last:border-0">
                    <td className="py-2 pr-4 font-medium text-[var(--ink)]">{u.name}</td>
                    <td className="py-2 pr-4 text-[var(--ink-muted)]">{u.email}</td>
                    <td className="py-2 pr-4 text-[var(--ink-muted)]">{u.roleLabel}</td>
                    <td className="py-2 pr-4">
                      <StatusBadge value={u.active ? 'Connected' : 'Offline'} />
                    </td>
                    <td className="py-2 pr-4">
                      <button
                        type="button"
                        onClick={() => toggleUser(u.id)}
                        className="rounded-md border border-[var(--border)] px-3 py-1 text-xs font-semibold text-navy-700 hover:bg-navy-50"
                      >
                        {u.active ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>

        <SectionCard title="Autonomy Envelope" description="Configurable autonomy per segment and value band (FR-P12)">
          <div className="flex flex-col gap-3">
            {autonomyConfig.map((cfg) => (
              <div key={cfg.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--border)] p-3">
                <div>
                  <p className="text-sm font-medium text-[var(--ink)]">{cfg.segment} &middot; {cfg.valueBand}</p>
                  <p className="text-xs text-[var(--ink-muted)]">Auto-approval {cfg.autoApprovalEnabled ? 'enabled' : 'disabled'} for this envelope</p>
                </div>
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 text-xs text-[var(--ink-muted)]">
                    Confidence threshold
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={cfg.confidenceThreshold}
                      onChange={(e) => updateThreshold(cfg.id, Number(e.target.value))}
                      className="w-16 rounded-md border border-[var(--border)] px-2 py-1 text-sm text-[var(--ink)]"
                    />
                    %
                  </label>
                  <button
                    type="button"
                    onClick={() => toggleAutoApproval(cfg.id)}
                    className={cn(
                      'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors',
                      cfg.autoApprovalEnabled ? 'bg-navy-600' : 'bg-navy-100',
                    )}
                    aria-label="Toggle auto-approval"
                  >
                    <span
                      className={cn(
                        'inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform',
                        cfg.autoApprovalEnabled ? 'translate-x-6' : 'translate-x-1',
                      )}
                    />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Release Gate" description="Model card + bias report + rollback plan per release (FR-P16)">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] text-xs uppercase tracking-wide text-[var(--ink-muted)]">
                  <th className="py-2 pr-4">Pillar</th>
                  <th className="py-2 pr-4">Model Version</th>
                  <th className="py-2 pr-4">Model Card</th>
                  <th className="py-2 pr-4">Bias Report</th>
                  <th className="py-2 pr-4">Rollback Plan</th>
                  <th className="py-2 pr-4">Gate</th>
                </tr>
              </thead>
              <tbody>
                {releaseGates.map((g) => (
                  <tr key={g.pillarId} className="border-b border-[var(--border)] last:border-0">
                    <td className="py-2 pr-4 font-medium text-[var(--ink)]">{epics.find((e) => e.id === g.pillarId)?.title}</td>
                    <td className="py-2 pr-4 font-mono text-xs text-[var(--ink-muted)]">{g.modelVersion}</td>
                    <td className="py-2 pr-4 text-[var(--ink-muted)]">{g.modelCard}</td>
                    <td className="py-2 pr-4 text-[var(--ink-muted)]">{g.biasReport}</td>
                    <td className="py-2 pr-4 text-[var(--ink-muted)]">{g.rollbackPlan}</td>
                    <td className="py-2 pr-4"><StatusBadge value={g.gateStatus === 'Production-band' ? 'Connected' : 'Degraded'} /> <span className="ml-2 text-xs text-[var(--ink-muted)]">{g.gateStatus}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>

        <SectionCard title="Integration Management">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] text-xs uppercase tracking-wide text-[var(--ink-muted)]">
                  <th className="py-2 pr-4">System</th>
                  <th className="py-2 pr-4">Mechanism</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 pr-4">Last Sync</th>
                </tr>
              </thead>
              <tbody>
                {integrations.map((i) => (
                  <tr key={i.id} className="border-b border-[var(--border)] last:border-0">
                    <td className="py-2 pr-4 font-medium text-[var(--ink)]">{i.name}</td>
                    <td className="py-2 pr-4 text-[var(--ink-muted)]">{i.mechanism}</td>
                    <td className="py-2 pr-4"><StatusBadge value={i.status} /></td>
                    <td className="py-2 pr-4 text-[var(--ink-muted)]">{new Date(i.lastSync).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      </div>
    </div>
  )
}
