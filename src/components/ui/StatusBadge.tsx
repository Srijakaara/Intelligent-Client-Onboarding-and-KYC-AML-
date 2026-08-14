import { cn } from '../../lib/utils'

const styles: Record<string, string> = {
  // Case status
  Pending: 'bg-warning-100 text-warning',
  'Auto Approved': 'bg-success-100 text-success',
  Approved: 'bg-success-100 text-success',
  Rejected: 'bg-danger-100 text-danger',
  Exception: 'bg-danger-100 text-danger',
  // Mode
  Auto: 'bg-navy-100 text-navy-700',
  HITL: 'bg-warning-100 text-warning',
  // Risk tier
  Low: 'bg-success-100 text-success',
  Medium: 'bg-warning-100 text-warning',
  High: 'bg-danger-100 text-danger',
  // Doc status
  verified: 'bg-success-100 text-success',
  missing: 'bg-danger-100 text-danger',
  mismatch: 'bg-danger-100 text-danger',
  illegible: 'bg-warning-100 text-warning',
  expired: 'bg-warning-100 text-warning',
  // Integration status
  Connected: 'bg-success-100 text-success',
  Degraded: 'bg-warning-100 text-warning',
  Offline: 'bg-danger-100 text-danger',
}

export default function StatusBadge({ value, className }: { value: string; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold capitalize',
        styles[value] ?? 'bg-navy-50 text-navy-700',
        className,
      )}
    >
      {value}
    </span>
  )
}
