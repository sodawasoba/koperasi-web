import { useEffect, useState } from 'react'
import { api } from '../lib/api.js'
import SearchSelect from '../components/SearchSelect.jsx'
import { rupiah, RupiahInput } from '../components/Rupiah.jsx'
import Receipt from '../components/Receipt.jsx'

export default function Sales() {
  const [data, setData] = useState({ members: [], products: [] })
  const [memberId, setMemberId] = useState('')
  const [qty, setQty] = useState({})
  const [unit, setUnit] = useState({})
  const [message, setMessage] = useState('')
  const [paid, setPaid] = useState('')
  const [credit, setCredit] = useState(false)
  const [dueDate, setDueDate] = useState('')
  const [receiptId, setReceiptId] = useState(null)
  const [success, setSuccess] = useState(null)
  const [busy, setBusy] = useState(false)
  const [search, setSearch] = useState('')
  const [pick, setPick] = useState({})

  const load = () =>
    api('/sales/options')
      .then(setData)
      .catch((e) => setMessage(e.message))
  useEffect(() => {
    load()
  }, [])

  const unitOf = (p) =>
    p.units.find((u) => u.name === unit[p.id]) ?? { name: p.unit, factor: 1, sell_price: p.sell_price }
  const items = data.products.filter((p) => Number(qty[p.id]) > 0)
  const total = items.reduce((s, p) => s + unitOf(p).sell_price * qty[p.id], 0)

  // Produk yang sudah diisi jumlahnya tetap tampil walau tidak cocok dengan pencarian
  const filled = (p) => Number(qty[p.id]) > 0
  const matches = data.products.filter(
    (p) => filled(p) || `${p.name} ${p.brand}`.toLowerCase().includes(search.trim().toLowerCase()),
  )
  // Per nama produk: merk yang sudah diisi tampil sendiri, sisanya dipilih lewat satu baris
  const visible = [...new Set(matches.map((p) => p.name))].flatMap((name) => {
    const group = matches.filter((p) => p.name === name)
    const open = group.filter((p) => !filled(p))
    const current = open.find((p) => p.id === pick[name]) ?? open[0]
    return group.filter((p) => filled(p) || p === current).map((p) => ({ ...p, choices: filled(p) ? [] : open }))
  })

  const member = data.members.find((m) => String(m.id) === String(memberId))
  // Uang bayar kosong berarti pas, kecuali saat bayar sebagian
  const invalidPaid = credit ? paid === '' || paid >= total : paid !== '' && paid < total

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    try {
      const sale = await api('/sales', {
        body: {
          member_id: memberId,
          paid: paid === '' ? null : paid,
          credit,
          due_date: credit ? dueDate || null : null,
          items: items.map((p) => ({ product_id: p.id, unit: unitOf(p).name, qty: qty[p.id] })),
        },
      })
      setMessage('')
      setSuccess({ invoice: sale.invoice_no, change: paid && !credit ? paid - total : 0 })
      setQty({})
      setUnit({})
      setMemberId('')
      setPaid('')
      setCredit(false)
      setDueDate('')
      setReceiptId(sale.id)
      await load()
    } catch {
      // pesan gagal sudah ditampilkan oleh notifikasi
    }
    setBusy(false)
  }

  if (receiptId)
    return (
      <Receipt
        saleId={receiptId}
        success={success}
        onClose={() => {
          setReceiptId(null)
          setMessage('')
        }}
      />
    )

  return (
    <form className="sales" onSubmit={submit}>
      {message && <p role="status">{message}</p>}
      <section className="form-section">
        <h3 className="form-title">Data penjualan</h3>
        <div className="fields">
      <label>
        Anggota
        <SearchSelect
          placeholder="Cari nama atau kode anggota"
          value={memberId}
          onChange={setMemberId}
          options={data.members.map((m) => ({ id: m.id, label: `${m.code} ${m.name}${Number(m.debt) ? ' (ada utang)' : ''}` }))}
        />
      </label>
      <label>
        Cari produk
        <input
          type="search"
          placeholder="Ketik nama produk atau merk"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
        />
      </label>
        </div>
        {Number(member?.debt) > 0 && (
          <p className="debt-note" role="status">
            {member.name} masih punya kekurangan bayar {rupiah(member.debt)}.
          </p>
        )}
      </section>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th>Produk</th>
              <th>Merk</th>
              <th>Satuan</th>
              <th>Harga</th>
              <th>Stok</th>
              <th>Jumlah beli</th>
              <th>Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((p) => (
              <tr key={p.id}>
                <td>{p.name}</td>
                <td>
                  {p.choices.length > 1 ? (
                    <select
                      aria-label={`Merk ${p.name}`}
                      value={p.id}
                      onChange={(e) => setPick({ ...pick, [p.name]: Number(e.target.value) })}
                    >
                      {p.choices.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.brand || 'Tanpa merk'}
                        </option>
                      ))}
                    </select>
                  ) : (
                    p.brand || '-'
                  )}
                </td>
                <td>
                  <select
                    aria-label={`Satuan ${p.name}`}
                    value={unitOf(p).name}
                    onChange={(e) => setUnit({ ...unit, [p.id]: e.target.value })}
                  >
                    <option>{p.unit}</option>
                    {p.units.map((u) => (
                      <option key={u.id}>{u.name}</option>
                    ))}
                  </select>
                </td>
                <td>{rupiah(unitOf(p).sell_price)}</td>
                <td>
                  {Number(p.stock)} {p.unit}
                </td>
                <td>
                  <input
                    type="number"
                    min="0"
                    max={Math.floor((p.stock / unitOf(p).factor) * 1000) / 1000}
                    step="0.001"
                    aria-label={`Jumlah ${p.name}`}
                    value={qty[p.id] ?? ''}
                    onChange={(e) => {
                      setPick({ ...pick, [p.name]: p.id })
                      setQty({ ...qty, [p.id]: e.target.value })
                    }}
                  />
                </td>
                <td>{rupiah(unitOf(p).sell_price * (qty[p.id] || 0))}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan="6">Total belanja (tunai)</td>
              <td>{rupiah(total)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
      <section className="form-section payment">
        <div className="payment-input">
          <h3 className="form-title">Pembayaran</h3>
          <div className="segmented" role="group" aria-label="Jenis pembayaran">
            {[
              [false, 'Lunas'],
              [true, 'Bayar sebagian'],
            ].map(([value, label]) => (
              <button key={label} type="button" aria-pressed={credit === value} onClick={() => setCredit(value)}>
                {label}
              </button>
            ))}
          </div>
          <div className="fields">
            <label>
              {credit ? 'Uang dibayar sekarang' : 'Uang diterima'}
              <RupiahInput
                value={paid}
                onChange={setPaid}
                required={credit}
                placeholder={credit ? 'Masukkan jumlah' : 'Kosongkan jika uang pas'}
              />
            </label>
            {credit && (
              <label>
                Janji lunas (opsional)
                <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
              </label>
            )}
          </div>
          {credit && <p className="hint">Sisanya dicatat sebagai utang anggota.</p>}
        </div>

        <div className="payment-summary">
          <dl aria-live="polite">
            <div>
              <dt>Total belanja</dt>
              <dd>{rupiah(total)}</dd>
            </div>
            <div>
              <dt>Dibayar</dt>
              <dd>{rupiah(paid === '' ? (credit ? 0 : total) : paid)}</dd>
            </div>
            <div className={credit ? 'result debt' : 'result'}>
              <dt>{credit ? 'Sisa utang' : 'Kembalian'}</dt>
              <dd>{rupiah(Math.max(0, credit ? total - paid : (paid === '' ? total : paid) - total))}</dd>
            </div>
          </dl>
          {items.length > 0 && invalidPaid && (
            <p className="error" role="alert">
              {credit ? 'Isi jumlah yang lebih kecil dari total belanja.' : 'Uang diterima kurang dari total.'}
            </p>
          )}
          <button disabled={busy || !items.length || invalidPaid}>Simpan penjualan</button>
        </div>
      </section>
    </form>
  )
}
