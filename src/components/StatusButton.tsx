import type { StatusString } from '../lib/types'
import { STATUS_META } from '../lib/utils'

interface StatusButtonProps {
  status: StatusString
  isActive: boolean
  onClick: () => void
}

export function StatusButton({ status, isActive, onClick }: StatusButtonProps) {
  const meta = STATUS_META[status]

  return (
    <button
      className={`sbtn ${isActive ? 'sbtn-active' : ''}`}
      onClick={onClick}
      style={isActive ? {
        color: meta.color,
        backgroundColor: meta.bg,
        borderColor: meta.border,
        boxShadow: meta.glow,
      } : undefined}
    >
      {isActive && (
        <span
          className="sbtn-shine"
          style={{ background: `linear-gradient(135deg, ${meta.color}, transparent)` }}
        />
      )}
      <span
        className="sbtn-dot"
        style={isActive ? {
          backgroundColor: meta.color,
          boxShadow: `0 0 8px ${meta.color}`,
        } : undefined}
      />
      {status}
    </button>
  )
}
