import { useMemo, useState } from 'react'
import type { Member } from '../lib/types'
import { X, CalendarDays, KeyRound, Check } from 'lucide-react'
import { STATUS_META } from '../lib/utils'
import { useAppStore } from '../store/useAppStore'

interface HistoryViewerProps {
  member: Member
  onClose: () => void
}

export function HistoryViewer({ member, onClose }: HistoryViewerProps) {
  const [filterMonth, setFilterMonth] = useState('ALL')

  const months = useMemo(() => {
    const s = new Set<string>()
    member.logs.forEach(log => s.add(log.date.substring(0, 7)))
    return Array.from(s).sort((a, b) => b.localeCompare(a))
  }, [member.logs])

  const filteredLogs = useMemo(() => {
    let logs = [...member.logs].reverse()
    if (filterMonth !== 'ALL') {
      logs = logs.filter(l => l.date.startsWith(filterMonth))
    }
    return logs
  }, [filterMonth, member.logs])

  const handleResetPin = () => {
    if (confirm('本当にこのユーザーのPINを削除して再登録可能にしますか？')) {
      useAppStore.setState(prev => ({
        appData: {
          ...prev.appData,
          members: prev.appData.members.map(m =>
            m.id === member.id ? { ...m, pin: null } : m
          ),
        },
      }))
      alert('PIN設定をリセットしました')
    }
  }

  return (
    <div className="overlay">
      <div className="modal modal-lg history-modal anim-scale-in">
        <button className="modal-close-btn" onClick={onClose}>
          <X size={18} />
        </button>

        <div className="history-header">
          <div className="history-title-group">
            <div className="history-icon-circle">
              <CalendarDays size={20} />
            </div>
            <div>
              <div className="history-title">{member.name} — 履歴</div>
              <div className="history-subtitle">{member.logs.length} records mapped</div>
            </div>
          </div>
        </div>

        <div className="history-toolbar">
          <select
            className="filter-select"
            value={filterMonth}
            onChange={e => setFilterMonth(e.target.value)}
          >
            <option value="ALL">ALL MONTHS</option>
            {months.map(m => <option key={m} value={m}>{m}</option>)}
          </select>

          <button className="btn-danger-sm" onClick={handleResetPin}>
            <KeyRound size={11} />
            RESET PIN
          </button>
        </div>

        <div className="history-list">
          {filteredLogs.length === 0 ? (
            <div className="history-empty">NO RECORDS FOUND</div>
          ) : (
            filteredLogs.map((log, idx) => {
              const meta = STATUS_META[log.status] || STATUS_META['未入力']
              return (
                <div key={idx} className="history-row">
                  <div className="history-row-left">
                    <span className="history-date">{log.date}</span>
                    <span
                      className="status-badge"
                      style={{
                        color: meta.color,
                        backgroundColor: meta.bg,
                        border: `1px solid ${meta.border}`,
                      }}
                    >
                      {log.status}
                    </span>
                  </div>
                  <div className="history-row-right">
                    <span>IN: <strong>{log.startTime || '--:--'}</strong></span>
                    <span>OUT: <strong>{log.endTime || '--:--'}</strong></span>
                  </div>
                </div>
              )
            })
          )}
        </div>

        <div className="history-footer">
          <Check size={12} className="icon" />
          翌月10日に過去の記録は自動削除されます
        </div>
      </div>
    </div>
  )
}
