import { useState } from 'react'
import { useAppStore } from '../store/useAppStore'
import { User, Lock } from 'lucide-react'
import { PinPad } from './PinPad'

/**
 * ログインセレクター：アプリ起動時に自分の名前を選んでPIN認証する。
 * これにより、自分以外のカードは操作できなくなる。
 */
export function LoginSelector() {
  const { appData, loginAsMember, gistToken, gistId, sessionMemberId } = useAppStore()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [showPin, setShowPin] = useState(false)

  // Gist未設定のときは表示しない（SetupDialogが先に出る）
  if (!gistToken && !gistId) return null

  // すでにログイン済みならスキップ
  if (sessionMemberId) return null

  // メンバーが0人のときはログイン画面を出さない（先にメンバー管理で追加してもらう）
  if (appData.members.length === 0) return null

  const selectedMember = appData.members.find(m => m.id === selectedId)

  const handleSelect = (memberId: string) => {
    const m = appData.members.find(x => x.id === memberId)
    if (!m) return

    if (!m.pin) {
      // PINが未設定ならそのままログイン
      loginAsMember(memberId)
    } else {
      setSelectedId(memberId)
      setShowPin(true)
    }
  }

  const handlePinVerify = (pin: string) => {
    if (!selectedMember) return
    if (pin === selectedMember.pin) {
      loginAsMember(selectedMember.id)
      setShowPin(false)
    } else {
      alert('PINコードが一致しません。')
    }
  }

  return (
    <>
      <div className="overlay" style={{ zIndex: 150 }}>
        <div className="modal modal-md anim-scale-in" style={{ padding: 32 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
            <User size={22} style={{ color: 'var(--accent)' }} />
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#fff' }}>ログイン</h2>
          </div>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 24, lineHeight: 1.7 }}>
            自分の名前を選択してください。<br />
            他のメンバーの状況は閲覧のみで変更できません。
          </p>

          <div className="login-member-list">
            {appData.members.map(m => (
              <button
                key={m.id}
                className="login-member-item"
                onClick={() => handleSelect(m.id)}
              >
                <span className="login-member-avatar">{m.name.charAt(0)}</span>
                <span className="login-member-name">{m.name}</span>
                {m.pin && <Lock size={12} style={{ color: 'var(--text-muted)', marginLeft: 'auto' }} />}
              </button>
            ))}
          </div>
        </div>
      </div>

      {showPin && selectedMember && (
        <PinPad
          title={`${selectedMember.name} — PIN入力`}
          onClose={() => { setShowPin(false); setSelectedId(null) }}
          onVerify={handlePinVerify}
        />
      )}
    </>
  )
}
