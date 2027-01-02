import EmptyState from '../components/EmptyState.jsx'
import { useEffect, useState } from 'react'
import { api } from '../lib/api.js'
import PendingReceipts from '../components/PendingReceipts.jsx'
import Debts from '../components/Debts.jsx'
import { rupiah } from '../components/Rupiah.jsx'

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const today = new Date().toLocaleDateString('en-CA')
    Promise.all([api(`/reports?period=month&date=${today}`), api('/products')])
      .then(([report, { products }]) => setData({ report, products }))
      .catch((e) => setError(e.message))
  }, [])

  if (error)
    return (
      <p className="error" role="alert">
        {error}
      </p>
    )
  if (!data) return <p>Memuat…</p>

  const { summary, rows } = data.report
  const low = data.products.filter((p) => Number(p.stock) <= Number(p.min_stock))
  const tiles = [
    ['Penjualan bulan ini', rupiah(summary.omzet)],
    ['Keuntungan bulan ini', rupiah(summary.profit)],
    ['Jumlah transaksi', summary.count],
    ['Nilai stok (HPP)', rupiah(data.products.reduce((t, p) => t + p.stock * p.avg_cost, 0))],
  ]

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

      <PendingReceipts />
      <Debts />

      <section className="box">
      <h2>Penjualan harian</h2>
      {!rows.length ? (
        <EmptyState icon="cart" title="Belum ada penjualan bulan ini" text="Data akan muncul setelah transaksi pertama disimpan." />
      ) : (
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Tanggal</th>
                <th>Penjualan</th>
                <th>Keuntungan</th>
              </tr>
            </thead>
            <tbody>
              {rows
                .slice(-7)
                .reverse()
                .map((r) => (
                  <tr key={r.label}>
                    <td>{r.label}</td>
                    <td>{rupiah(r.omzet)}</td>
                    <td>{rupiah(r.profit)}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
      </section>

      <section className="box">
      <h2>Stok yang perlu diisi</h2>
      {!low.length ? (
        <EmptyState icon="check" title="Stok aman" text="Belum ada produk yang perlu diisi ulang." />
      ) : (
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Produk</th>
                <th>Sisa stok</th>
              </tr>
            </thead>
            <tbody>
              {low.map((p) => (
                <tr key={p.id}>
                  <td>{p.name}</td>
                  <td>
                    {Number(p.stock)} {p.unit}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      </section>
    </>
  )
}
