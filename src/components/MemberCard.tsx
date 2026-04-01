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

  const now = new Date()
  const isFirefly = member.status === '未入力' && now.getHours() >= 23

  return (
    <div
      className={`glass-panel card-row anim-fade-in ${isFirefly ? 'firefly-card' : ''} ${isOwner ? 'card-owner-glow' : ''}`}
      style={{ animationDelay: `${index * 30}ms` }}
    >
      {/* 名前 */}
      <span className="cr-name">{member.name}</span>

      {/* ステータスバッジ（目立つように） */}
      <span
        className={`cr-status ${isFirefly ? 'cr-status-firefly' : ''}`}
        style={{
          color: meta.color,
          backgroundColor: meta.bg,
          border: `1px solid ${meta.border}`,
          boxShadow: isFirefly ? meta.glow : undefined,
        }}
      >
        {member.status}
      </span>

      {/* IN / OUT 時刻 */}
      <div className="cr-times">
        <span className="cr-time-group">
          <span className="cr-time-label">IN</span>
          <span className="cr-time-val">{member.startTime || '--:--'}</span>
        </span>
        <span className="cr-time-group">
          <span className="cr-time-label">OUT</span>
          <span className="cr-time-val">{member.endTime || '--:--'}</span>
        </span>
      </div>
    </div>
  )
}
