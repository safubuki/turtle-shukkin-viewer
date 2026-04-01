import { useState, useRef, useMemo } from 'react'
import { useAppStore } from '../store/useAppStore'
import { Database, Key, Check, Info, X, ShieldCheck, UserPlus, UserMinus, Plus, Trash2, Download, ChevronLeft, ChevronRight } from 'lucide-react'
import { PinPad } from './PinPad'
import { STATUS_META, getCurrentDateString } from '../lib/utils'

interface Props {
  onClose: () => void
  forceSetupTab?: boolean
}

export function SettingsDialog({ onClose, forceSetupTab }: Props) {
  const { gistToken, gistId, setGistConfig, appData, addMember, removeMember, verifyAdminPin } = useAppStore()
  const todayStr = getCurrentDateString()

  const [activeTab, setActiveTab] = useState<'setup' | 'admin'>(forceSetupTab ? 'setup' : 'setup')
  const [token, setToken] = useState(gistToken)
  const [id, setId] = useState(gistId)

  // メンバー管理
  const [adminAuthed, setAdminAuthed] = useState(false)
  const [showAdminPin, setShowAdminPin] = useState(false)
  const [newName, setNewName] = useState('')
  const [deleteTarget, setDeleteTarget] = useState('')
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null)
  const [adminSubTab, setAdminSubTab] = useState<'manage' | 'data'>('manage')
  const inputRef = useRef<HTMLInputElement>(null)

  // カレンダー用
  const [calMonth, setCalMonth] = useState(() => new Date())
  const [selectedDate, setSelectedDate] = useState<string | null>(getCurrentDateString())

  const handleSave = () => {
    setGistConfig(token.trim(), id.trim())
    if (!forceSetupTab) onClose()
  }

  // メンバー管理タブのアンロック
  const handleAdminTabClick = () => {
    if (!adminAuthed) {
      setShowAdminPin(true)
    } else {
      setActiveTab('admin')
    }
  }

  const handleAdminPinVerify = (pin: string) => {
    if (verifyAdminPin(pin)) {
      setAdminAuthed(true)
      setActiveTab('admin')
      setShowAdminPin(false)
    } else { alert('管理者PINが正しくありません。') }
  }

  const handleAdd = () => {
    if (!newName.trim()) return
    addMember(newName.trim())
    showMsg(`「${newName.trim()}」を追加しました`, 'success')
    setNewName('')
    setTimeout(() => inputRef.current?.focus(), 50)
  }

  const handleDelete = () => {
    if (!deleteTarget) return
    const m = appData.members.find(m => m.id === deleteTarget)
    if (!m) return
    if (!confirm(`「${m.name}」を削除しますか？`)) return
    removeMember(deleteTarget)
    showMsg(`「${m.name}」を削除しました`, 'success')
    setDeleteTarget('')
  }

  const showMsg = (text: string, type: 'success' | 'error') => {
    setMessage({ text, type })
    setTimeout(() => setMessage(null), 3000)
  }

  // カレンダー生成
  const calendarDays = useMemo(() => {
    const y = calMonth.getFullYear(), m = calMonth.getMonth()
    const first = new Date(y, m, 1)
    const last = new Date(y, m + 1, 0)
    const days: (number | null)[] = []
    for (let i = 0; i < first.getDay(); i++) days.push(null)
    for (let d = 1; d <= last.getDate(); d++) days.push(d)
    return days
  }, [calMonth])

  const calMonthStr = `${calMonth.getFullYear()}-${String(calMonth.getMonth() + 1).padStart(2, '0')}`

  // 選択日のデータ
  const selectedDayData = useMemo(() => {
    if (!selectedDate) return null
    return appData.members.map(m => {
      const log = m.logs.find(l => l.date === selectedDate)
      // 今日のデータかチェック
      if (selectedDate === todayStr) {
        return { name: m.name, status: m.status, startTime: m.startTime, endTime: m.endTime }
      }
      if (log) return { name: m.name, status: log.status, startTime: log.startTime, endTime: log.endTime }
      return { name: m.name, status: '---', startTime: null, endTime: null }
    })
  }, [selectedDate, appData])

  // CSV生成
  const handleCSV = () => {
    const rows = ['名前,日付,ステータス,IN,OUT']
    appData.members.forEach(m => {
      if (m.status !== '未入力') {
        const today = new Date()
        rows.push(`${m.name},${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')},${m.status},${m.startTime || ''},${m.endTime || ''}`)
      }
      m.logs.forEach(log => rows.push(`${m.name},${log.date},${log.status},${log.startTime || ''},${log.endTime || ''}`))
    })
    const blob = new Blob(['\uFEFF' + rows.join('\n')], { type: 'text/csv;charset=utf-8;' })
    const a = document.createElement('a')
    const url = URL.createObjectURL(blob)
    a.href = url
    a.download = `shukkin_${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const canClose = !forceSetupTab || (gistToken && gistId)

  return (
    <>
      <div className="overlay" style={{ zIndex: 200 }}>
        <div className="modal modal-lg anim-scale-in" style={{ padding: 28, maxHeight: '90vh', overflowY: 'auto' }}>
          {canClose && (
            <button className="modal-close-btn" onClick={onClose}><X size={18} /></button>
          )}

          {/* タブ */}
          <div className="settings-tabs">
            <button className={`settings-tab ${activeTab === 'setup' ? 'active' : ''}`} onClick={() => setActiveTab('setup')}>
              <Database size={14} /> 初期設定
            </button>
            <button className={`settings-tab ${activeTab === 'admin' ? 'active' : ''}`} onClick={handleAdminTabClick}>
              <ShieldCheck size={14} /> メンバー管理
              {!adminAuthed && <span className="tab-lock">🔒</span>}
            </button>
          </div>

          {/* 接続設定タブ */}
          {activeTab === 'setup' && (
            <div>
              <div className="setup-info-box">
                <Info size={14} />
                <div>
                  <strong>この設定は管理者が最初に1回だけ登録します。</strong><br />
                  1. GitHubでシークレットGistを1つ作成します。<br />
                  2. GistのURLからIDをコピーし、PATと一緒に入力します。<br />
                  3. 保存すると接続設定はこのブラウザに保存されます。
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Gist ID</label>
                <input type="text" className="form-input" value={id} onChange={e => setId(e.target.value)} placeholder="e.g. 5d52b1eb..." />
              </div>
              <div className="form-group">
                <label className="form-label">Token (PAT)</label>
                <div className="form-input-icon">
                  <Key size={16} className="icon" />
                  <input type="password" className="form-input" value={token} onChange={e => setToken(e.target.value)} placeholder="ghp_xxxxxxxxxxxx" />
                </div>
              </div>
              <button className="btn-primary" onClick={handleSave}>
                <Check size={18} /> 保存して接続
              </button>
            </div>
          )}

          {/* メンバー管理タブ */}
          {activeTab === 'admin' && adminAuthed && (
            <div>
              {/* サブタブ */}
              <div className="mgr-tabs">
                <button className={`mgr-tab ${adminSubTab === 'manage' ? 'active' : ''}`} onClick={() => setAdminSubTab('manage')}>追加・削除</button>
                <button className={`mgr-tab ${adminSubTab === 'data' ? 'active' : ''}`} onClick={() => setAdminSubTab('data')}>出勤データ</button>
              </div>

              {message && <div className={`mgr-message ${message.type}`}>{message.text}</div>}

              {adminSubTab === 'manage' && (
                <>
                  <div className="mgr-section">
                    <div className="mgr-section-title"><UserPlus size={14} /> メンバー追加</div>
                    <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 10 }}>名前を入力してEnterで連続追加</p>
                    <div className="mgr-input-row">
                      <input ref={inputRef} type="text" className="form-input" placeholder="メンバー名…" value={newName}
                        onChange={e => setNewName(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAdd()} autoFocus />
                      <button className="mgr-action-btn add" onClick={handleAdd} disabled={!newName.trim()}>
                        <Plus size={14} /> 追加
                      </button>
                    </div>
                  </div>
                  <div className="mgr-section">
                    <div className="mgr-section-title"><UserMinus size={14} /> メンバー削除</div>
                    <div className="mgr-input-row">
                      <select className="filter-select mgr-select" value={deleteTarget} onChange={e => setDeleteTarget(e.target.value)}>
                        <option value="">-- 選択 --</option>
                        {appData.members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                      </select>
                      <button className="mgr-action-btn delete" onClick={handleDelete} disabled={!deleteTarget}>
                        <Trash2 size={14} /> 削除
                      </button>
                    </div>
                  </div>
                  <div className="mgr-section">
                    <div className="mgr-section-title">登録済み ({appData.members.length}名)</div>
                    <div className="mgr-member-list">
                      {appData.members.map(m => (
                        <div key={m.id} className="mgr-member-row">
                          <span className="mgr-member-avatar">{m.name.charAt(0)}</span>
                          <span className="mgr-member-name">{m.name}</span>
                          <span className="mgr-member-pin">{m.pin ? 'PIN設定済' : 'PIN未設定'}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {adminSubTab === 'data' && (
                <div className="mgr-section">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                    <div className="mgr-section-title">出勤データ（当月＋前月）</div>
                    <button className="mgr-action-btn add" onClick={handleCSV}>
                      <Download size={14} /> CSV
                    </button>
                  </div>

                  <p className="mgr-data-note">カレンダーの日付を選ぶと、その日の全メンバーの勤怠データを表示します。</p>

                  {/* ミニカレンダー */}
                  <div className="mini-cal">
                    <div className="mini-cal-nav">
                      <button onClick={() => setCalMonth(d => new Date(d.getFullYear(), d.getMonth() - 1))}>
                        <ChevronLeft size={16} />
                      </button>
                      <span className="mini-cal-title">{calMonth.getFullYear()}年{calMonth.getMonth() + 1}月</span>
                      <button onClick={() => setCalMonth(d => new Date(d.getFullYear(), d.getMonth() + 1))}>
                        <ChevronRight size={16} />
                      </button>
                    </div>
                    <div className="mini-cal-grid">
                      {['日','月','火','水','木','金','土'].map(d => (
                        <span key={d} className="mini-cal-dow">{d}</span>
                      ))}
                      {calendarDays.map((day, i) => {
                        if (day === null) return <span key={i} />
                        const dateStr = `${calMonthStr}-${String(day).padStart(2, '0')}`
                        const isSelected = selectedDate === dateStr
                        const hasHistoricalData = appData.members.some(m => m.logs.some(l => l.date === dateStr))
                        const hasTodayData = dateStr === todayStr && appData.members.some(m => m.status !== '退社' || Boolean(m.startTime) || Boolean(m.endTime))
                        const hasData = hasHistoricalData || hasTodayData
                        return (
                          <button
                            key={i}
                            className={`mini-cal-day ${isSelected ? 'selected' : ''} ${hasData ? 'has-data' : ''}`}
                            onClick={() => setSelectedDate(dateStr)}
                          >
                            {day}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* 選択日のデータ表示 */}
                  {selectedDate && selectedDayData && (
                    <div style={{ marginTop: 16 }}>
                      <div className="mgr-section-title">{selectedDate} の出勤状況</div>
                      <div className="data-table-wrap">
                        <table className="data-table">
                          <thead>
                            <tr><th>名前</th><th>ステータス</th><th>IN</th><th>OUT</th></tr>
                          </thead>
                          <tbody>
                            {selectedDayData.map((d, i) => {
                              const m = STATUS_META[d.status as keyof typeof STATUS_META]
                              return (
                                <tr key={i}>
                                  <td className="data-name">{d.name}</td>
                                  <td>
                                    {m ? (
                                      <span className="data-status" style={{ color: m.color, backgroundColor: m.bg, border: `1px solid ${m.border}` }}>
                                        {d.status}
                                      </span>
                                    ) : <span style={{ color: 'var(--text-muted)' }}>---</span>}
                                  </td>
                                  <td className="data-time">{d.startTime || '--:--'}</td>
                                  <td className="data-time">{d.endTime || '--:--'}</td>
                                </tr>
                              )
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {showAdminPin && (
        <PinPad title="管理者PIN" onClose={() => setShowAdminPin(false)} onVerify={handleAdminPinVerify} />
      )}
    </>
  )
}
