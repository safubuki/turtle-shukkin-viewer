import type { Member } from '../lib/types'
import { STATUS_META } from '../lib/utils'
import { useAppStore } from '../store/useAppStore'

interface MemberCardProps {
  member: Member
  index: number
}

export function MemberCard({ member, index }: MemberCardProps) {
  const { sessionMemberId } = useAppStore()
  const meta = STATUS_META[member.status] || STATUS_META['未入力']
  const isOwner = member.id === sessionMemberId

  return (
    <article
      className={`glass-panel card-row anim-fade-in ${isOwner ? 'card-owner-glow' : ''}`}
      style={{ animationDelay: `${index * 30}ms` }}
    >
      <div className="card-cell card-name-cell">
        <span className="card-cell-label">名前</span>
        <span className="cr-name">{member.name}</span>
      </div>

      <div className="card-cell card-status-cell">
        <span className="card-cell-label">出勤状況</span>
        <span
          className="cr-status"
          style={{
            color: meta.color,
            backgroundColor: meta.bg,
            border: `1px solid ${meta.border}`,
            boxShadow: meta.glow,
          }}
        >
          {member.status}
        </span>
      </div>

      <div className="card-cell card-time-cell">
        <span className="card-cell-label">IN</span>
        <span className="cr-time-val">{member.startTime || '--:--'}</span>
      </div>

      <div className="card-cell card-time-cell">
        <span className="card-cell-label">OUT</span>
        <span className="cr-time-val">{member.endTime || '--:--'}</span>
      </div>
    </article>
  )
}
