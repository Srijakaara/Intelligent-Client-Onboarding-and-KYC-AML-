import { NavLink } from 'react-router-dom'
import { BarChart3, Home, LayoutList, Settings, ShieldCheck, X, type LucideIcon } from 'lucide-react'
import { useAuthStore } from '../store/useAuthStore'
import sidebarLinks from '../data/sidebarLinks.json'
import { cn } from '../lib/utils'

const iconMap: Record<string, LucideIcon> = {
  Home,
  LayoutList,
  ShieldCheck,
  BarChart3,
  Settings,
}

interface SidebarProps {
  mobileOpen: boolean
  onMobileClose: () => void
}

export default function Sidebar({ mobileOpen, onMobileClose }: SidebarProps) {
  const user = useAuthStore((s) => s.user)
  const links = user ? (sidebarLinks as Record<string, { label: string; path: string; icon: string }[]>)[user.role] ?? [] : []

  const linkList = (
    <nav className="flex flex-1 flex-col gap-1 p-3">
      {links.map((link) => {
        const Icon = iconMap[link.icon] ?? LayoutList
        return (
          <NavLink
            key={link.path}
            to={link.path}
            end={link.path === '/'}
            onClick={onMobileClose}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-navy-950 text-white'
                  : 'text-[var(--ink-muted)] hover:bg-navy-50 hover:text-navy-700',
              )
            }
          >
            <Icon size={18} />
            {link.label}
          </NavLink>
        )
      })}
    </nav>
  )

  return (
    <>
      <aside className="hidden w-60 shrink-0 overflow-y-auto border-r border-[var(--border)] bg-[var(--surface)] sm:flex sm:flex-col">
        {linkList}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 sm:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={onMobileClose} />
          <div className="absolute inset-y-0 left-0 flex w-64 flex-col bg-[var(--surface)] shadow-xl">
            <div className="flex items-center justify-between border-b border-[var(--border)] p-4">
              <span className="text-sm font-semibold text-[var(--ink)]">Menu</span>
              <button type="button" onClick={onMobileClose} className="rounded-md p-1 text-[var(--ink-muted)] hover:bg-navy-50">
                <X size={18} />
              </button>
            </div>
            {linkList}
          </div>
        </div>
      )}
    </>
  )
}
