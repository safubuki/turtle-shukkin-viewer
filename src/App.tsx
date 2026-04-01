import { useEffect, useState } from 'react'
import './index.css'
import { Clock, RotateCw, Settings, LogOut } from 'lucide-react'
import { Dashboard } from './components/Dashboard'
import { LoginSelector } from './components/LoginSelector'
import { StatusSidebar } from './components/StatusSidebar'
import { SettingsDialog } from './components/SettingsDialog'
import { useAppStore } from './store/useAppStore'

function App() {
  const [now, setNow] = useState(new Date())
  const [showSettings, setShowSettings] = useState(false)
  const {
    fetchData, isLoading, checkAndResetDaily, error,
    sessionMemberId, logout, appData, gistToken, gistId,
  } = useAppStore()

  // 初回Gist未設定なら設定ダイアログを自動オープン
  const needsSetup = !gistToken || !gistId

  useEffect(() => {
    fetchData()
    const timer = setInterval(() => {
      setNow(new Date())
      checkAndResetDaily()
    }, 60000)
    return () => clearInterval(timer)
  }, [])

  const sessionMember = appData.members.find(m => m.id === sessionMemberId)

  return (
    <>
      <LoginSelector />

      {(showSettings || needsSetup) && (
        <SettingsDialog
          onClose={() => setShowSettings(false)}
          forceSetupTab={needsSetup}
        />
      )}

      <div className="app-layout">
        {/* メインエリア */}
        <div className="app-main">
          <header className="app-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div className="header-brand">
                <h1>Easy Quick <span>Shukkin Board</span></h1>
                <p>Real-time Attendance Dashboard</p>
              </div>
              {isLoading && (
                <div className="sync-badge">
                  <RotateCw size={11} /> SYNCING…
                </div>
              )}
              {error && <div className="error-badge">ERR</div>}
            </div>

            <div className="header-right">
              {sessionMember && (
                <div className="session-badge">
                  <span className="session-avatar">{sessionMember.name.charAt(0)}</span>
                  <span className="session-name">{sessionMember.name}</span>
                  <button className="session-logout" onClick={logout} title="ログアウト">
                    <LogOut size={13} />
                  </button>
                </div>
              )}
              <button className="header-btn" onClick={() => setShowSettings(true)} title="設定">
                <Settings size={18} />
              </button>
              <div className="header-clock">
                <Clock size={16} />
                <span>{now.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
            </div>
          </header>

          <main>
            <Dashboard />
          </main>
        </div>

        {/* 右サイドバー: ステータス切替 + 履歴 */}
        {sessionMemberId && <StatusSidebar />}
      </div>
    </>
  )
}

export default App
