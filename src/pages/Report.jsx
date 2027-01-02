import { useEffect, useState } from 'react'
import { api } from '../lib/api.js'
import { rupiah } from '../components/Rupiah.jsx'

const COLS = [
  ['omzet', 'Penjualan'],
  ['hpp', 'HPP'],
  ['profit', 'Keuntungan'],
  ['margin', 'Sisa margin'],
]

export default function Report() {
  const [period, setPeriod] = useState('month')
  const [date, setDate] = useState(() => new Date().toLocaleDateString('en-CA'))
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!date) return
    let current = true
    setData(null)
    setError('')
    api(`/reports?period=${period}&date=${date}`)
      .then((d) => current && setData(d))
      .catch((e) => current && setError(e.message))
    return () => {
      current = false
    }
  }, [period, date])

  return (
    <>
      <div className="product">
        <label>
          Periode
          <select value={period} onChange={(e) => setPeriod(e.target.value)}>
            <option value="week">Mingguan</option>
            <option value="month">Bulanan</option>
            <option value="year">Tahunan</option>
          </select>
        </label>
        <label>
          Tanggal dalam periode
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {!data && !error && <p>Memuat…</p>}
      {data && (
        <>
          <p>
            {data.from} sampai {data.to}, {data.summary.count} transaksi. Pembelian dari supplier:{' '}
            {rupiah(data.purchases)}
          </p>
          <table className="summary">
            <tbody>
              <tr>
                <td>Penjualan</td>
                <td>{rupiah(data.summary.omzet)}</td>
              </tr>
              <tr>
                <td>Dikurangi HPP</td>
                <td>{rupiah(data.summary.hpp)}</td>
              </tr>
              <tr className="sum">
                <td>Keuntungan</td>
                <td>{rupiah(data.summary.profit)}</td>
              </tr>
              {data.allocations.map((a) => (
                <tr key={a.name}>
                  <td>{a.name}</td>
                  <td>{rupiah(a.amount)}</td>
                </tr>
              ))}
              <tr className="sum">
                <td>Sisa margin (dari pembagian anggota)</td>
                <td>{rupiah(data.summary.margin)}</td>
              </tr>
              {data.summary.pending !== 0 && (
                <tr>
                  <td>Keuntungan yang belum dibagi (isi di menu Anggota)</td>
                  <td>{rupiah(data.summary.pending)}</td>
                </tr>
              )}
            </tbody>
          </table>
          <h2>Rincian per {period === 'year' ? 'bulan' : 'hari'}</h2>
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>{period === 'year' ? 'Bulan' : 'Tanggal'}</th>
                  {COLS.map(([k, label]) => (
                    <th key={k}>{label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.rows.map((r) => (
                  <tr key={r.label}>
                    <td>{r.label}</td>
                    {COLS.map(([k]) => (
                      <td key={k}>{rupiah(r[k])}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td>Total</td>
                  {COLS.map(([k]) => (
                    <td key={k}>{rupiah(data.summary[k])}</td>
                  ))}
                </tr>
              </tfoot>
            </table>
          </div>
        </>
      )}
    </>
  )
}
