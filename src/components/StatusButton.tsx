import type { StatusString } from '../lib/types'
import { STATUS_META } from '../lib/utils'

interface StatusButtonProps {
  status: StatusString
  isActive: boolean
  onClick: () => void
  disabled?: boolean
  title?: string
}

export function StatusButton({ status, isActive, onClick, disabled = false, title }: StatusButtonProps) {
  const meta = STATUS_META[status]

  return (
    <button
      type="button"
      className={`sbtn ${isActive ? 'sbtn-active' : ''} ${disabled ? 'sbtn-disabled' : ''}`}
      onClick={onClick}
      disabled={disabled}
      title={title}
      aria-pressed={isActive}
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
