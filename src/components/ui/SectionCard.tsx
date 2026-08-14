import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'

interface SectionCardProps {
  title: string
  description?: string
  children: ReactNode
  className?: string
  action?: ReactNode
}

export default function SectionCard({ title, description, children, className, action }: SectionCardProps) {
  return (
    <section
      className={cn(
        'rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm',
        className,
      )}
    >
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-[var(--ink)]">{title}</h2>
          {description && <p className="mt-1 text-sm text-[var(--ink-muted)]">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}
