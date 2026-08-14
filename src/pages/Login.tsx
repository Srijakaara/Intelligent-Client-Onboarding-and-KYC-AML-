import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { LayoutList, ShieldCheck, BarChart3, Settings, type LucideIcon } from 'lucide-react'
import users from '../data/users.json'
import { useAuthStore } from '../store/useAuthStore'

const roleIcons: Record<string, LucideIcon> = {
  operational: LayoutList,
  auditor: ShieldCheck,
  executive: BarChart3,
  admin: Settings,
}

const roleRoutes: Record<string, string> = {
  operational: '/workbench',
  auditor: '/auditor',
  executive: '/executive',
  admin: '/admin',
}

export default function Login() {
  const navigate = useNavigate()
  const login = useAuthStore((s) => s.login)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const match = users.find((u) => u.email === email && u.password === password)
    if (!match) {
      setError('Invalid email or password. Try one of the demo roles below.')
      return
    }
    login(match)
    navigate(roleRoutes[match.role] ?? '/workbench')
  }

  function handleQuickFill(userEmail: string, userPassword: string) {
    setEmail(userEmail)
    setPassword(userPassword)
    setError('')
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--surface-muted)] px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex flex-col items-center">
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-navy-950 font-mono text-lg font-bold text-white">A</div>
          <h1 className="text-xl font-bold text-[var(--ink)]">Aurum Onboarding &amp; KYC AML</h1>
          <p className="text-sm text-[var(--ink-muted)]">Sign in to the POC prototype</p>
        </div>

        <form onSubmit={handleSubmit} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
          <label className="mb-1 block text-xs font-medium text-[var(--ink-muted)]" htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mb-4 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-navy-500"
            placeholder="you@aurum.ai"
            required
          />
          <label className="mb-1 block text-xs font-medium text-[var(--ink-muted)]" htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mb-4 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-navy-500"
            placeholder="••••••••"
            required
          />
          {error && <p className="mb-4 text-sm text-danger">{error}</p>}
          <button
            type="submit"
            className="w-full rounded-lg bg-navy-950 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-navy-800"
          >
            Sign In
          </button>
        </form>

        <div className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]">Demo roles &mdash; click to autofill</p>
          <div className="flex flex-col gap-2">
            {users.map((u) => {
              const Icon = roleIcons[u.role] ?? LayoutList
              return (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => handleQuickFill(u.email, u.password)}
                  className="flex items-center gap-3 rounded-lg border border-[var(--border)] p-3 text-left transition-colors hover:border-navy-400 hover:bg-navy-50"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-navy-100 text-navy-700">
                    <Icon size={16} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[var(--ink)]">{u.roleLabel}</p>
                    <p className="text-xs text-[var(--ink-muted)]">{u.roleDescription}</p>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
