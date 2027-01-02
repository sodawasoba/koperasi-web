import AllocationTypes from '../components/AllocationTypes.jsx'
import { useEffect, useState } from 'react'
import { api } from '../lib/api.js'
import { rupiah, RupiahInput } from '../components/Rupiah.jsx'

const EMPTY = { name: '', nik: '', phone: '', address: '', email: '' }
const LABELS = { name: 'Nama', nik: 'NIK', phone: 'Telepon', address: 'Alamat', email: 'Email' }

function SaleSplit({ sale, types, onSaved }) {
  const [amounts, setAmounts] = useState(() =>
    Object.fromEntries(sale.allocations.map((a) => [a.allocation_type_id, Number(a.amount)])),
  )
  const [error, setError] = useState('')
  const profit = sale.total - sale.total_cost
  const debt = sale.total - sale.paid
  const unpaid = debt > 0
  // Jenis nonaktif tetap tampil pada belanja yang sudah memakainya, supaya nilainya tidak hilang
  const shown = types.filter((t) => t.is_active || sale.allocations.some((a) => a.allocation_type_id === t.id))
  // Sisa hanya ditampilkan selagi mengisi; setelah disimpan dilihat di Laporan
  const saved =
    sale.allocations.length > 0 &&
    sale.allocations.every((a) => Number(a.amount) === Number(amounts[a.allocation_type_id] || 0))
  const rest = profit - shown.reduce((s, t) => s + Number(amounts[t.id] || 0), 0)

  async function submit(e) {
    e.preventDefault()
    setError('')
    try {
      await api(`/sales/${sale.id}/allocations`, {
        method: 'PUT',
        body: { allocations: shown.map((t) => ({ allocation_type_id: t.id, amount: amounts[t.id] || 0 })) },
      })
      await onSaved()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <form className="card" onSubmit={submit}>
      <h3 className="form-title">Pembagian keuntungan</h3>
      <header>
        <div>
          <strong>{sale.invoice_no}</strong>
          <small>{new Date(sale.created_at).toLocaleDateString('id-ID', { dateStyle: 'long' })}</small>
        </div>
        <span className={unpaid ? 'badge debt' : sale.allocations.length ? 'badge done' : 'badge'}>
          {unpaid ? 'Belum lunas' : sale.allocations.length ? 'Sudah dibagi' : 'Belum dibagi'}
        </span>
      </header>
      <dl>
        <div>
          <dt>Belanja</dt>
          <dd>{rupiah(sale.total)}</dd>
        </div>
        <div>
          <dt>HPP</dt>
          <dd>{rupiah(sale.total_cost)}</dd>
        </div>
        <div>
          <dt>Keuntungan</dt>
          <dd>{rupiah(profit)}</dd>
        </div>
      </dl>
      {unpaid ? (
        <div className="debt-note">
          <p>
            Dibayar <strong>{rupiah(sale.paid)}</strong>, sisa utang <strong>{rupiah(debt)}</strong>
            {sale.due_date && ` (janji lunas ${new Date(sale.due_date).toLocaleDateString('id-ID')})`}.
          </p>
          <p>
            Margin saat ini (uang masuk dikurangi HPP):{' '}
            <strong className={sale.paid < sale.total_cost ? 'error' : undefined}>
              {rupiah(sale.paid - sale.total_cost)}
            </strong>
          </p>
          <p>Keuntungan baru bisa dibagi setelah utang lunas.</p>
        </div>
      ) : (
        <>
      <div className="fields">
        {shown.map((t) => (
          <label key={t.id}>
            {t.name}
            <RupiahInput value={amounts[t.id]} onChange={(v) => setAmounts({ ...amounts, [t.id]: v })} />
          </label>
        ))}
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <footer>
        {saved ? (
          <span>Sisa margin tercatat di menu Laporan.</span>
        ) : (
          <span className={rest < 0 ? 'error' : undefined}>
            Belum dialokasikan: <strong>{rupiah(rest)}</strong>
          </span>
        )}
        <button disabled={rest < 0}>Simpan pembagian</button>
      </footer>
        </>
      )}
    </form>
  )
}

export default function Members({ role }) {
  const [members, setMembers] = useState([])
  const [form, setForm] = useState(EMPTY)
  const [selected, setSelected] = useState(null)
  const [detail, setDetail] = useState(null)
  const [error, setError] = useState('')

  const load = () =>
    api('/members')
      .then(setMembers)
      .catch((e) => setError(e.message))
  const open = (m) => {
    if (m.id !== selected?.id) setDetail(null)
    setSelected(m)
    return api(`/members/${m.id}/sales`)
      .then(setDetail)
      .catch((e) => setError(e.message))
  }
  useEffect(() => {
    load()
  }, [])

  async function submit(e) {
    e.preventDefault()
    setError('')
    try {
      await api('/members', { body: form })
      setForm(EMPTY)
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  if (selected)
    return (
      <>
        <div className="page-head">
          <button
            type="button"
            className="back"
            onClick={() => {
              setSelected(null)
              setDetail(null)
            }}
          >
            <span aria-hidden="true">←</span> Kembali ke daftar anggota
          </button>
          <h2>{selected.name}</h2>
        </div>
        {error && <p className="error">{error}</p>}
        {!detail && !error && <p>Memuat…</p>}
        {detail && (
          <dl className="card stats">
            <div>
              <dt>Saldo tabungan</dt>
              <dd>{rupiah(detail.savings)}</dd>
            </div>
            <div>
              <dt>Total belanja</dt>
              <dd>{rupiah(detail.sales.reduce((t, x) => t + Number(x.total), 0))}</dd>
            </div>
            <div>
              <dt>Jumlah transaksi</dt>
              <dd>{detail.sales.length}</dd>
            </div>
          </dl>
        )}
        {detail && !detail.sales.length && <p>Anggota ini belum pernah belanja.</p>}
        {detail && <AllocationTypes onChanged={() => open(selected)} />}
        {detail?.sales.map((s) => (
          <SaleSplit key={s.id} sale={s} types={detail.types} onSaved={() => open(selected)} />
        ))}
      </>
    )

  return (
    <>
      <form className="product" onSubmit={submit}>
        <h3 className="form-title">Data anggota</h3>
        {Object.entries(LABELS).map(([key, label]) => (
          <label key={key}>
            {label}
            <input
              required={key === 'name' || key === 'nik'}
              value={form[key]}
              onChange={(e) => setForm({ ...form, [key]: e.target.value })}
            />
          </label>
        ))}
        <button>Tambah anggota</button>
      </form>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th>Kode</th>
              <th>Nama</th>
              <th>Telepon</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {members.map((m) => (
              <tr key={m.id}>
                <td>{m.code}</td>
                <td>
                  {m.name} {Number(m.debt) > 0 && <span className="badge debt">Utang {rupiah(m.debt)}</span>}
                </td>
                <td>{m.phone}</td>
                <td>{role === 'manager' && <button onClick={() => open(m)}>Lihat belanja</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
