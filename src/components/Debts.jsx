import EmptyState from './EmptyState.jsx'
import { useEffect, useState } from 'react'
import { api } from '../lib/api.js'
import { rupiah, RupiahInput } from './Rupiah.jsx'

const tanggal = (d) => new Date(d).toLocaleDateString('id-ID', { dateStyle: 'medium' })

export default function Debts() {
  const [debts, setDebts] = useState([])
  const [amounts, setAmounts] = useState({})
  const [error, setError] = useState('')

  const load = () =>
    api('/debts')
      .then(setDebts)
      .catch((e) => setError(e.message))
  useEffect(() => {
    load()
  }, [])

  async function pay(d) {
    if (!window.confirm(`Terima ${rupiah(amounts[d.id])} dari ${d.member}?`)) return
    setError('')
    try {
      await api(`/sales/${d.id}/payments`, { body: { amount: amounts[d.id] } })
      setAmounts({ ...amounts, [d.id]: '' })
      await load()
    } catch (e) {
      setError(e.message)
    }
  }

  const today = new Date().toLocaleDateString('en-CA')
  const late = debts.filter((d) => d.due_date && d.due_date <= today).length
  const total = debts.reduce((s, d) => s + d.total - d.paid, 0)

  return (
    <>
      {debts.length > 0 && (
        <p className="debt-note" role="status">
          <strong>Pengingat:</strong> {debts.length} transaksi belum lunas, total {rupiah(total)}.
          {late > 0 && ` ${late} sudah jatuh tempo.`}
        </p>
      )}
      <section className="box">
      <h2>Kekurangan bayar anggota</h2>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {!debts.length ? (
        <EmptyState icon="check" title="Semua sudah lunas" text="Tidak ada kekurangan bayar anggota." />
      ) : (
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Anggota</th>
                <th>Invoice</th>
                <th>Total</th>
                <th>Dibayar</th>
                <th>Sisa</th>
                <th>Jatuh tempo</th>
                <th>Terima pembayaran</th>
              </tr>
            </thead>
            <tbody>
              {debts.map((d) => (
                <tr key={d.id}>
                  <td>
                    {d.member}
                    <br />
                    <small>
                      {d.code} {d.phone}
                    </small>
                  </td>
                  <td>
                    {d.invoice_no}
                    <br />
                    <small>{tanggal(d.date)}</small>
                  </td>
                  <td>{rupiah(d.total)}</td>
                  <td>{rupiah(d.paid)}</td>
                  <td>
                    <strong>{rupiah(d.total - d.paid)}</strong>
                  </td>
                  <td className={d.due_date && d.due_date <= today ? 'error' : undefined}>
                    {d.due_date ? tanggal(d.due_date) : '-'}
                  </td>
                  <td className="pay-cell">
                    <RupiahInput
                      aria-label={`Jumlah bayar ${d.invoice_no}`}
                      value={amounts[d.id] ?? ''}
                      onChange={(v) => setAmounts({ ...amounts, [d.id]: v })}
                    />
                    <button
                      disabled={!Number(amounts[d.id]) || amounts[d.id] > d.total - d.paid}
                      onClick={() => pay(d)}
                    >
                      Bayar
                    </button>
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
