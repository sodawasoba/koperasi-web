import { useEffect, useState } from 'react'
import { api } from '../lib/api.js'
import ReceiptPaper from './ReceiptPaper.jsx'
import SuccessDialog from './SuccessDialog.jsx'

export default function Receipt({ saleId, success, onClose, note = 'Penjualan sudah disimpan.', closeLabel = 'Transaksi baru' }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([api('/receipt-settings'), api(`/sales/${saleId}/receipt`)])
      .then(([settings, sale]) => setData({ settings, sale }))
      .catch((e) => setError(e.message))
  }, [saleId])

  return (
    <div className="receipt-view">
      {success && <SuccessDialog {...success} ready={!!data} onNew={onClose} />}
      <p role="status">{note}</p>
      {error && <p className="error">{error}</p>}
      {data && <ReceiptPaper {...data} />}
      <button disabled={!data} onClick={() => window.print()}>
        Cetak struk
      </button>{' '}
      <button onClick={onClose}>{closeLabel}</button>
    </div>
  )
}
