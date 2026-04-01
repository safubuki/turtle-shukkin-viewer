import { useMemo, useState } from 'react'
import type { AttendanceLog, Member } from '../lib/types'
import { X, History, Check } from 'lucide-react'
import { STATUS_META, getCurrentDateString } from '../lib/utils'

interface HistoryViewerProps {
  member: Member
  onClose: () => void
}

export function HistoryViewer({ member, onClose }: HistoryViewerProps) {
  const today = getCurrentDateString()
  const currentMonth = today.substring(0, 7)
  const hasTodaySnapshot = member.status !== '退社' || Boolean(member.startTime) || Boolean(member.endTime)

  const timeline = useMemo<AttendanceLog[]>(() => {
    const logs = [...member.logs]

    if (hasTodaySnapshot && !logs.some(log => log.date === today)) {
      logs.push({
        date: today,
        status: member.status,
        startTime: member.startTime,
        endTime: member.endTime,
      })
    }

    return logs.sort((a, b) => b.date.localeCompare(a.date))
  }, [hasTodaySnapshot, member.endTime, member.logs, member.startTime, member.status, today])

  const [filterMonth, setFilterMonth] = useState(currentMonth)

  const months = useMemo(() => {
    const s = new Set<string>()
    timeline.forEach(log => s.add(log.date.substring(0, 7)))
    return Array.from(s).sort((a, b) => b.localeCompare(a))
  }, [timeline])

  const filteredLogs = useMemo(() => {
    let logs = [...timeline]
    if (filterMonth !== 'ALL') {
      logs = logs.filter(l => l.date.startsWith(filterMonth))
    }
    return logs
  }, [filterMonth, timeline])

  return (
    <div className="overlay">
      <div className="modal modal-lg history-modal anim-scale-in">
        <button className="modal-close-btn" onClick={onClose}>
          <X size={18} />
        </button>

        <div className="history-header">
          <div className="history-title-group">
            <div className="history-icon-circle">
              <History size={20} />
            </div>
            <div>
              <div className="history-title">{member.name} の勤怠履歴</div>
              <div className="history-subtitle">{filteredLogs.length}件を表示中</div>
            </div>
          </div>
        </div>

        <div className="history-toolbar">
          <select
            className="filter-select"
            value={filterMonth}
            onChange={e => setFilterMonth(e.target.value)}
          >
            <option value="ALL">すべての月</option>
            {months.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>

        <div className="history-list">
          {filteredLogs.length === 0 ? (
            <div className="history-empty">該当する履歴はありません</div>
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
                    <span className="history-time-pair">
                      <span className="history-time-label">IN</span>
                      <strong className="history-time-value">{log.startTime || '--:--'}</strong>
                    </span>
                    <span className="history-time-pair">
                      <span className="history-time-label">OUT</span>
                      <strong className="history-time-value">{log.endTime || '--:--'}</strong>
                    </span>
                  </div>
                </div>
              )
            })
          )}
        </div>

        <div className="history-footer">
          <Check size={12} className="icon" />
          データは当月と前月のみ保持されます
        </div>
      </div>
    </div>
  )
}
