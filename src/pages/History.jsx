import EmptyState from '../components/EmptyState.jsx'
import { useEffect, useState } from 'react'
import { api } from '../lib/api.js'
import { rupiah } from '../components/Rupiah.jsx'
import Receipt from '../components/Receipt.jsx'

export default function History({ role }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [receiptId, setReceiptId] = useState(null)

  useEffect(() => {
    api('/sales/today')
      .then(setData)
      .catch((e) => setError(e.message))
  }, [])

  if (receiptId)
    return (
      <Receipt
        saleId={receiptId}
        note="Cetak ulang struk."
        closeLabel="Kembali ke riwayat"
        onClose={() => setReceiptId(null)}
      />
    )
  if (error)
    return (
      <p className="error" role="alert">
        {error}
      </p>
    )
  if (!data) return null

  const { summary, sales } = data
  const tiles = [
    ['Jumlah transaksi', summary.count],
    ['Total penjualan', rupiah(summary.total)],
    ['Tunai dari penjualan', rupiah(summary.cash)],
    ['Utang baru', rupiah(summary.debt)],
  ]
  if (role === 'manager') tiles.push(['Cicilan diterima', rupiah(summary.installments)])

  return (
    <>
      <dl className="tiles">
        {tiles.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      {!sales.length ? (
        <EmptyState icon="cart" title="Belum ada penjualan hari ini" text="Transaksi yang disimpan hari ini akan tampil di sini." />
      ) : (
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Jam</th>
                <th>Invoice</th>
                <th>Anggota</th>
                {role === 'manager' && <th>Kasir</th>}
                <th>Total</th>
                <th>Dibayar</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {sales.map((s) => (
                <tr key={s.id}>
                  <td>{new Date(s.time).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</td>
                  <td>{s.invoice_no}</td>
                  <td>{s.member}</td>
                  {role === 'manager' && <td>{s.cashier}</td>}
                  <td>{rupiah(s.total)}</td>
                  <td>{rupiah(Math.min(s.paid, s.total))}</td>
                  <td>
                    <span className={s.paid < s.total ? 'badge debt' : 'badge done'}>
                      {s.paid < s.total ? 'Belum lunas' : 'Lunas'}
                    </span>
                  </td>
                  <td>
                    <button onClick={() => setReceiptId(s.id)}>Cetak ulang</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
