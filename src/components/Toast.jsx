import { useEffect, useState } from 'react'

export default function Toast() {
  const [toast, setToast] = useState(null)

  useEffect(() => {
    const show = (e) => setToast({ ...e.detail, id: Date.now() })
    window.addEventListener('toast', show)
    return () => window.removeEventListener('toast', show)
  }, [])

  // Berhasil hilang sendiri; gagal dibiarkan lebih lama supaya sempat dibaca
  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), toast.ok ? 3000 : 6000)
    return () => clearTimeout(timer)
  }, [toast])

  return (
    <div className="toast-area" aria-live="polite">
      {toast && (
        <div key={toast.id} className={`toast ${toast.ok ? 'toast-ok' : 'toast-fail'}`}>
          <i className="toast-icon" aria-hidden="true">
            {toast.ok ? '✓' : '!'}
          </i>
          <div>
            <strong>{toast.ok ? 'Berhasil' : 'Gagal'}</strong>
            <span>{toast.text}</span>
          </div>
          <button type="button" aria-label="Tutup notifikasi" onClick={() => setToast(null)}>
            ×
          </button>
        </div>
      )}
    </div>
  )
}
