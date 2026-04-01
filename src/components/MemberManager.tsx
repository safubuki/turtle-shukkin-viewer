import { useState, useRef, useMemo } from 'react'
import { useAppStore } from '../store/useAppStore'
import { Settings, Plus, Trash2, X, ShieldCheck, UserPlus, UserMinus, Download } from 'lucide-react'
import { PinPad } from './PinPad'
import { STATUS_META } from '../lib/utils'

export function MemberManager() {
  const { appData, addMember, removeMember, verifyAdminPin } = useAppStore()
  const [isOpen, setIsOpen] = useState(false)
  const [isAuthed, setIsAuthed] = useState(false)
  const [showPinPad, setShowPinPad] = useState(false)
  const [newName, setNewName] = useState('')
  const [deleteTarget, setDeleteTarget] = useState('')
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null)
  const [activeTab, setActiveTab] = useState<'manage' | 'data'>('manage')
  const inputRef = useRef<HTMLInputElement>(null)

  const handleOpenClick = () => { setShowPinPad(true) }

  const handlePinVerify = (pin: string) => {
    if (verifyAdminPin(pin)) {
      setIsAuthed(true)
      setIsOpen(true)
      setShowPinPad(false)
    } else {
      alert('管理者PINが正しくありません。')
    }
  }

  const handleAdd = () => {
    if (!newName.trim()) return
    addMember(newName.trim())
    showMsg(`「${newName.trim()}」を追加しました`, 'success')
    setNewName('')
    setTimeout(() => inputRef.current?.focus(), 50)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleAdd()
  }

  const handleDelete = () => {
    if (!deleteTarget) return
    const member = appData.members.find(m => m.id === deleteTarget)
    if (!member) return
    if (!confirm(`「${member.name}」を削除してよろしいですか？\n※出勤履歴も削除されます`)) return
    removeMember(deleteTarget)
    showMsg(`「${member.name}」を削除しました`, 'success')
    setDeleteTarget('')
  }

  const handleClose = () => { setIsOpen(false); setIsAuthed(false); setMessage(null); setActiveTab('manage') }

  const showMsg = (text: string, type: 'success' | 'error') => {
    setMessage({ text, type })
    setTimeout(() => setMessage(null), 3000)
  }

  // CSV生成
  const csvData = useMemo(() => {
    const rows: string[] = ['名前,日付,ステータス,IN,OUT']
    appData.members.forEach(m => {
      // 今日のデータ
      if (m.status !== '未入力') {
        rows.push(`${m.name},今日,${m.status},${m.startTime || ''},${m.endTime || ''}`)
      }
      // 過去の履歴
      m.logs.forEach(log => {
        rows.push(`${m.name},${log.date},${log.status},${log.startTime || ''},${log.endTime || ''}`)
      })
    })
    return rows.join('\n')
  }, [appData])

  const handleDownloadCSV = () => {
    const bom = '\uFEFF'
    const blob = new Blob([bom + csvData], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `shukkin_data_${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <>
      <button className="btn-add" onClick={handleOpenClick}>
        <Settings size={14} />
        メンバー管理
      </button>

      {showPinPad && !isAuthed && (
        <PinPad title="管理者PINを入力" onClose={() => setShowPinPad(false)} onVerify={handlePinVerify} />
      )}

      {isOpen && isAuthed && (
        <div className="overlay">
          <div className="modal modal-lg anim-scale-in" style={{ padding: 28 }}>
            <button className="modal-close-btn" onClick={handleClose}><X size={18} /></button>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
              <ShieldCheck size={20} style={{ color: 'var(--accent)' }} />
              <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#fff' }}>メンバー管理</h2>
            </div>

            {/* タブ切り替え */}
            <div className="mgr-tabs">
              <button className={`mgr-tab ${activeTab === 'manage' ? 'active' : ''}`} onClick={() => setActiveTab('manage')}>
                追加・削除
              </button>
              <button className={`mgr-tab ${activeTab === 'data' ? 'active' : ''}`} onClick={() => setActiveTab('data')}>
                出勤データ
              </button>
            </div>

            {message && (
              <div className={`mgr-message ${message.type}`}>{message.text}</div>
            )}

            {activeTab === 'manage' && (
              <>
                {/* メンバー追加セクション */}
                <div className="mgr-section">
                  <div className="mgr-section-title"><UserPlus size={14} /> メンバー追加</div>
                  <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 10 }}>
                    名前を入力してEnterで連続追加できます
                  </p>
                  <div className="mgr-input-row">
                    <input
                      ref={inputRef}
                      type="text"
                      className="form-input"
                      placeholder="メンバー名を入力…"
                      value={newName}
                      onChange={e => setNewName(e.target.value)}
                      onKeyDown={handleKeyDown}
                      autoFocus
                    />
                    <button className="mgr-action-btn add" onClick={handleAdd} disabled={!newName.trim()}>
                      <Plus size={14} /> 追加
                    </button>
                  </div>
                </div>

                {/* メンバー削除セクション */}
                <div className="mgr-section">
                  <div className="mgr-section-title"><UserMinus size={14} /> メンバー削除</div>
                  <div className="mgr-input-row">
                    <select className="filter-select mgr-select" value={deleteTarget} onChange={e => setDeleteTarget(e.target.value)}>
                      <option value="">-- メンバーを選択 --</option>
                      {appData.members.map(m => (<option key={m.id} value={m.id}>{m.name}</option>))}
                    </select>
                    <button className="mgr-action-btn delete" onClick={handleDelete} disabled={!deleteTarget}>
                      <Trash2 size={14} /> 削除
                    </button>
                  </div>
                </div>

                {/* 登録済みメンバー一覧 */}
                <div className="mgr-section">
                  <div className="mgr-section-title">登録済みメンバー ({appData.members.length}名)</div>
                  <div className="mgr-member-list">
                    {appData.members.length === 0 ? (
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', padding: 16, textAlign: 'center' }}>
                        メンバーが登録されていません
                      </div>
                    ) : (
                      appData.members.map(m => (
                        <div key={m.id} className="mgr-member-row">
                          <span className="mgr-member-avatar">{m.name.charAt(0)}</span>
                          <span className="mgr-member-name">{m.name}</span>
                          <span className="mgr-member-pin">{m.pin ? 'PIN設定済' : 'PIN未設定'}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </>
            )}

            {activeTab === 'data' && (
              <div className="mgr-section">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <div className="mgr-section-title">全メンバー出勤データ</div>
                  <button className="mgr-action-btn add" onClick={handleDownloadCSV}>
                    <Download size={14} /> CSV ダウンロード
                  </button>
                </div>

                <div className="data-table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>名前</th>
                        <th>本日のステータス</th>
                        <th>IN</th>
                        <th>OUT</th>
                        <th>履歴件数</th>
                      </tr>
                    </thead>
                    <tbody>
                      {appData.members.map(m => {
                        const meta = STATUS_META[m.status]
                        return (
                          <tr key={m.id}>
                            <td className="data-name">{m.name}</td>
                            <td>
                              <span className="data-status" style={{ color: meta.color, backgroundColor: meta.bg, border: `1px solid ${meta.border}` }}>
                                {m.status}
                              </span>
                            </td>
                            <td className="data-time">{m.startTime || '--:--'}</td>
                            <td className="data-time">{m.endTime || '--:--'}</td>
                            <td className="data-count">{m.logs.length}</td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}
