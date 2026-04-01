import { useEffect, useState } from 'react'
import { useAppStore } from '../store/useAppStore'
import { MemberCard } from './MemberCard'
import { Users } from 'lucide-react'

export function Dashboard() {
  const { appData } = useAppStore()
  const [, setTick] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => setTick(t => t + 1), 60000)
    return () => clearInterval(timer)
  }, [])

  return (
    <div>
      <div className="section-header">
        <h2 className="section-title">
          <Users size={18} className="icon" />
          メンバー状況
          <span className="section-count">({appData.members.length})</span>
        </h2>
      </div>

      <div className="member-grid">
        {appData.members.length === 0 ? (
          <div className="empty-state">
            <Users size={28} style={{ opacity: 0.3, marginBottom: 6 }} />
            <span>メンバーが登録されていません</span>
            <span style={{ fontSize: '0.7rem' }}>⚙ 設定 → メンバー管理 から追加してください</span>
          </div>
        ) : (
          appData.members.map((member, i) => (
            <MemberCard key={member.id} member={member} index={i} />
          ))
        )}
      </div>
    </div>
  )
}
