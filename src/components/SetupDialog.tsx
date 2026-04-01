import { useState } from 'react'
import { useAppStore } from '../store/useAppStore'
import { Database, Key, Check, Info } from 'lucide-react'

export function SetupDialog() {
  const { setGistConfig, gistToken, gistId } = useAppStore()
  const [token, setToken] = useState(gistToken)
  const [id, setId] = useState(gistId)
  const [isOpen, setIsOpen] = useState(!gistToken || !gistId)

  const handleSave = () => {
    setGistConfig(token, id)
    setIsOpen(false)
  }

  if (!isOpen) return null

  return (
    <div className="overlay" style={{ zIndex: 200 }}>
      <div className="modal modal-md setup-modal anim-scale-in">
        <div className="setup-header">
          <Database size={24} className="icon" />
          <h2>初期設定</h2>
        </div>

        <div className="setup-info-box">
          <Info size={14} />
          <div>
            <strong>この設定は管理者が1回だけ行います。</strong><br />
            管理者がGitHub上に「データ保存用のGist」を1つ作成し、<br />
            そのIDとアクセストークンをここに入力します。<br />
            一度入力すればブラウザに保存され、次回以降は不要です。
          </div>
        </div>

        <p className="setup-desc">
          ※ローカルで試す場合は適当な文字を入力しても動作します（データは保存されません）
        </p>

        <div className="form-group">
          <label className="form-label">Gist ID（管理者から共有されたID）</label>
          <input
            type="text"
            className="form-input"
            value={id}
            onChange={e => setId(e.target.value)}
            placeholder="e.g. 5d52b1eb..."
          />
        </div>

        <div className="form-group">
          <label className="form-label">Token（管理者から共有されたトークン）</label>
          <div className="form-input-icon">
            <Key size={16} className="icon" />
            <input
              type="password"
              className="form-input"
              value={token}
              onChange={e => setToken(e.target.value)}
              placeholder="ghp_xxxxxxxxxxxx"
            />
          </div>
        </div>

        <button className="btn-primary" onClick={handleSave}>
          <Check size={18} />
          接続して開始
        </button>
      </div>
    </div>
  )
}
