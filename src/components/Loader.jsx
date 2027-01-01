import { useEffect, useState } from 'react'
import { pending } from '../lib/api.js'

export default function Loader({ text = 'Memuat data' }) {
  return (
    <div className="loader" role="status">
      <div className="loader-card">
        <div className="loader-ring" aria-hidden="true">
          <i />
          <i />
          <span>RK</span>
        </div>
        <p>
          {text}
          <b aria-hidden="true">.</b>
          <b aria-hidden="true">.</b>
          <b aria-hidden="true">.</b>
        </p>
      </div>
    </div>
  )
}

// Tampil di tengah layar selama halaman mengambil data
export function PageLoader() {
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const update = () => setBusy(pending > 0)
    update()
    window.addEventListener('loading', update)
    return () => window.removeEventListener('loading', update)
  }, [])

  return busy ? <Loader /> : null
}
