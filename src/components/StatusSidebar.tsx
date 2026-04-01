import { useState } from 'react'
import { useAppStore } from '../store/useAppStore'
import { STATUS_META } from '../lib/utils'
import type { StatusString } from '../lib/types'
import { PinPad } from './PinPad'
import { HistoryViewer } from './HistoryViewer'
import { History, LogOut } from 'lucide-react'

const ACTIVE_STATUSES: StatusString[] = ['出社', '在宅', '出張', '年休', '不在']

export function StatusSidebar() {
  const { sessionMemberId, appData, updateMemberStatus, updateMemberPin, logout } = useAppStore()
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
    void updateMemberStatus(member.id, target)
  }

  const handlePinSet = (pin: string) => {
    void updateMemberPin(member.id, pin)
    setShowPinSetup(false)
  }

  return (
    <>
      <aside className="status-sidebar">
        <div className="glass-panel status-sidebar-panel">
          <div className="sidebar-current">
            <div className="sidebar-label">自分の操作</div>
            <div className="sidebar-current-name">{member.name}</div>
          </div>

          <div className="sidebar-section-title">状態を選択</div>

          <div className="sidebar-buttons">
            {ACTIVE_STATUSES.map(st => {
              const meta = STATUS_META[st]
              const isActive = member.status === st
              return (
                <button
                  key={st}
                  type="button"
                  className={`sidebar-btn ${isActive ? 'sidebar-btn-active' : ''}`}
                  onClick={() => handleToggle(st)}
                  style={isActive ? {
                    color: meta.color,
                    backgroundColor: meta.bg,
                    borderColor: meta.border,
                    boxShadow: meta.glow,
                  } : undefined}
                >
                  <span className="sidebar-btn-text">{st}</span>
                </button>
              )
            })}
          </div>

          <div className="sidebar-callout">
            <strong>同じ状態ボタンをもう一度押すと退社になります。</strong>
            <span>年休は時刻を記録せず、翌日もそのまま維持します。</span>
          </div>

          <div className="sidebar-divider" />

          <div className="sidebar-utility-group">
            <button type="button" className="sidebar-history-btn" onClick={() => setShowHistory(true)}>
              <History size={18} />
              <span>1か月の勤怠履歴</span>
            </button>

            <button type="button" className="sidebar-logout-btn" onClick={logout}>
              <LogOut size={16} />
              <span>ログアウト</span>
            </button>
          </div>
        </div>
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
