import { useState } from 'react'
import { useAppStore } from '../store/useAppStore'
import { STATUS_META } from '../lib/utils'
import type { StatusString } from '../lib/types'
import { PinPad } from './PinPad'
import { HistoryViewer } from './HistoryViewer'
import { History } from 'lucide-react'

const ACTIVE_STATUSES: StatusString[] = ['出社', '在宅', '出張', '年休', '不在']

export function StatusSidebar() {
  const { sessionMemberId, appData, updateMemberStatus, updateMemberPin } = useAppStore()
  const member = appData.members.find(m => m.id === sessionMemberId)

  const [showPinSetup, setShowPinSetup] = useState(false)
  const [showHistory, setShowHistory] = useState(false)

  if (!member) return null

  const handleToggle = (clicked: StatusString) => {
    if (!member.pin) {
      setShowPinSetup(true)
      return
    }
    const target = member.status === clicked ? '退社' : clicked
    updateMemberStatus(member.id, target)
  }

  const handlePinSet = (pin: string) => {
    updateMemberPin(member.id, pin)
    setShowPinSetup(false)
  }

  return (
    <>
      <aside className="status-sidebar">
        <div className="sidebar-label">ステータス切替</div>

        <div className="sidebar-buttons">
          {ACTIVE_STATUSES.map(st => {
            const meta = STATUS_META[st]
            const isActive = member.status === st
            return (
              <button
                key={st}
                className={`sidebar-btn ${isActive ? 'sidebar-btn-active' : ''}`}
                onClick={() => handleToggle(st)}
                style={isActive ? {
                  color: meta.color,
                  backgroundColor: meta.bg,
                  borderColor: meta.border,
                  boxShadow: meta.glow,
                } : undefined}
              >
                <span className="sidebar-btn-dot" style={isActive ? {
                  backgroundColor: meta.color,
                  boxShadow: `0 0 8px ${meta.color}`,
                } : undefined} />
                <span className="sidebar-btn-text">{st}</span>
                <span className="sidebar-btn-label">{meta.label}</span>
              </button>
            )
          })}
        </div>

        <div className="sidebar-divider" />

        <button className="sidebar-history-btn" onClick={() => setShowHistory(true)}>
          <History size={18} />
          <span>勤怠履歴</span>
        </button>
      </aside>

      {showPinSetup && (
        <PinPad title="初回PIN設定" onClose={() => setShowPinSetup(false)} onVerify={handlePinSet} />
      )}
      {showHistory && member && (
        <HistoryViewer member={member} onClose={() => setShowHistory(false)} />
      )}
    </>
  )
}
