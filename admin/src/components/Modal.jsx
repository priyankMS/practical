import { useEffect } from 'react'

export default function Modal({ title, onClose, closable = true, children }) {
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && !event.defaultPrevented && closable) onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [closable, onClose])

  return (
    <div className="overlay">
      <div className="dialog dialog-wide" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="dialog-header">
          <h2 id="modal-title">{title}</h2>
          <button type="button" className="close" aria-label="Close" onClick={onClose} disabled={!closable}>×</button>
        </div>
        {children}
      </div>
    </div>
  )
}
