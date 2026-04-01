import { useState } from 'react'
import { Shield, Delete, X } from 'lucide-react'

interface PinPadProps {
  onClose: () => void
  onVerify: (pin: string) => void
  title?: string
}

export function PinPad({ onClose, onVerify, title = 'ENTER PIN' }: PinPadProps) {
  const [pin, setPin] = useState('')
  const MAX = 4

  const press = (num: number) => {
    if (pin.length < MAX) {
      const next = pin + num
      setPin(next)
      if (next.length === MAX) {
        setTimeout(() => { onVerify(next); setPin('') }, 120)
      }
    }
  }

  const back = () => setPin(p => p.slice(0, -1))

  return (
    <div className="overlay" style={{ zIndex: 250 }}>
      <div className="modal modal-sm pinpad anim-scale-in">
        <button className="modal-close-btn" onClick={onClose}>
          <X size={18} />
        </button>

        <Shield size={32} className="pinpad-icon" />
        <div className="pinpad-title">{title}</div>

        <div className="pin-dots">
          {Array.from({ length: MAX }).map((_, i) => (
            <div key={i} className={`pin-dot ${i < pin.length ? 'filled' : ''}`} />
          ))}
        </div>

        <div className="pinpad-grid">
          {[1,2,3,4,5,6,7,8,9].map(n => (
            <button key={n} className="pinpad-key" onClick={() => press(n)}>{n}</button>
          ))}
          <div className="pinpad-key empty" />
          <button className="pinpad-key" onClick={() => press(0)}>0</button>
          <button className="pinpad-key backspace" onClick={back}>
            <Delete size={20} />
          </button>
        </div>
      </div>
    </div>
  )
}
