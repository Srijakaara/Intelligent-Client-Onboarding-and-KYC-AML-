import { useNavigate } from 'react-router-dom'
import { LogOut, Menu } from 'lucide-react'
import { useAuthStore } from '../store/useAuthStore'

interface NavbarProps {
  onMobileMenuClick: () => void
}

export default function Navbar({ onMobileMenuClick }: NavbarProps) {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)

  const initials = user?.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[var(--border)] bg-[var(--surface)] px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMobileMenuClick}
          className="rounded-md p-2 text-[var(--ink-muted)] hover:bg-navy-50 sm:hidden"
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-950 font-mono text-sm font-bold text-white">
            A
          </div>
          <div className="hidden flex-col leading-tight sm:flex">
            <span className="text-sm font-semibold text-[var(--ink)]">Aurum</span>
            <span className="text-xs text-[var(--ink-muted)]">Intelligent Onboarding &amp; KYC AML</span>
          </div>
        </div>
      </div>

      {user && (
        <div className="flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <p className="text-sm font-medium text-[var(--ink)]">{user.name}</p>
            <p className="text-xs text-[var(--ink-muted)]">{user.roleLabel}</p>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-navy-100 text-sm font-semibold text-navy-700">
            {initials}
          </div>
          <button
            type="button"
            onClick={() => {
              logout()
              navigate('/login')
            }}
            className="rounded-md p-2 text-[var(--ink-muted)] hover:bg-navy-50 hover:text-navy-700"
            aria-label="Log out"
          >
            <LogOut size={18} />
          </button>
        </div>
      )}
    </header>
  )
}
