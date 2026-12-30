import { useEffect, useRef } from 'react'
import { rupiah } from './Rupiah.jsx'

export default function SuccessDialog({ invoice, change, ready, onNew }) {
  const ref = useRef(null)

  useEffect(() => {
    if (!ref.current.open) ref.current.showModal()
  }, [])

  return (
    <dialog ref={ref} className="success-dialog" aria-labelledby="success-title">
      <svg className="success-check" viewBox="0 0 52 52" aria-hidden="true">
        <circle cx="26" cy="26" r="24" />
        <path d="M15 27l7 7 15-16" />
      </svg>
      <h2 id="success-title">Penjualan berhasil</h2>
      <p>{invoice}</p>
      {change > 0 && (
        <p className="success-change">
          Kembalian <strong>{rupiah(change)}</strong>
        </p>
      )}
      <div className="success-actions">
        <button type="button" disabled={!ready} onClick={() => window.print()}>
          Cetak struk
        </button>
        <button type="button" onClick={onNew}>
          Transaksi baru
        </button>
      </div>
      <button type="button" className="success-close" onClick={() => ref.current.close()}>
        Lihat struk
      </button>
    </dialog>
  )
}
