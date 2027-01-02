import { useEffect, useState } from 'react'
import { api } from '../lib/api.js'
import { UNITS } from '../lib/units.js'
import EmptyState from '../components/EmptyState.jsx'

const today = () => new Date().toLocaleDateString('en-CA')
const empty = () => ({ supplier_id: '', name: '', brand: '', unit: '', qty: '', date: today(), invoice_no: '' })
const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase()

export default function GoodsReceipts() {
  const [data, setData] = useState(null)
  const [form, setForm] = useState(empty)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const load = () =>
    api('/warehouse/receipts')
      .then(setData)
      .catch((e) => setError(e.message))
  useEffect(() => {
    load()
  }, [])

  if (!data)
    return error ? (
      <p className="error" role="alert">
        {error}
      </p>
    ) : null

  const product = data.products.find((p) => same(p.name, form.name) && same(p.brand, form.brand))

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await api('/warehouse/receipts', { body: { ...form, product_id: product?.id ?? null } })
      // supplier dan tanggal tetap, untuk barang berikutnya
      setForm({ ...empty(), supplier_id: form.supplier_id, date: form.date, invoice_no: form.invoice_no })
      await load()
    } catch (err) {
      setError(err.message)
    }
    setBusy(false)
  }

  const input = (key, label, props) => (
    <label>
      {label}
      <input value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value, ...((key === 'name' || key === 'brand') && { unit: '' }) })} {...props} />
    </label>
  )

  return (
    <>
      <form className="product" onSubmit={submit}>
        <h3 className="form-title">Terima barang dari supplier</h3>
        <label>
          Supplier
          <select required value={form.supplier_id} onChange={(e) => setForm({ ...form, supplier_id: e.target.value })}>
            <option value="">Pilih supplier</option>
            {data.suppliers.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
        {input('date', 'Tanggal', { type: 'date', required: true })}
        {input('invoice_no', 'No. nota supplier', { maxLength: 50, placeholder: 'Kosongkan jika tidak ada' })}
        {input('name', 'Nama produk', { required: true, list: 'gudang-produk', autoComplete: 'off' })}
        {input('brand', 'Merk', { list: 'gudang-merk', autoComplete: 'off', placeholder: 'Kosongkan jika tanpa merk' })}
        <datalist id="gudang-produk">
          {[...new Set(data.products.map((p) => p.name))].map((n) => (
            <option key={n} value={n} />
          ))}
        </datalist>
        <datalist id="gudang-merk">
          {data.products
            .filter((p) => p.brand && same(p.name, form.name))
            .map((p) => (
              <option key={p.id} value={p.brand} />
            ))}
        </datalist>
        <label>
          Satuan
          <select required value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })}>
            <option value="">Pilih satuan</option>
            {(product ? [product.unit, ...product.units.map((u) => u.name)] : Object.values(UNITS).flat()).map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        </label>
        {input('qty', 'Jumlah diterima', { type: 'number', required: true, min: '0.001', step: 'any' })}
        <button disabled={busy}>Kirim ke manager</button>
      </form>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      <section className="box">
        <h2>Riwayat penerimaan</h2>
        {!data.receipts.length ? (
          <EmptyState title="Belum ada penerimaan" text="Barang yang kamu kirim akan tampil di sini." />
        ) : (
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>Tanggal</th>
                  <th>Supplier</th>
                  <th>Produk</th>
                  <th>Jumlah</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {data.receipts.map((r) => (
                  <tr key={r.id}>
                    <td>{new Date(r.date).toLocaleDateString('id-ID')}</td>
                    <td>
                      {r.supplier?.name}
                      {r.invoice_no && <small> · Nota {r.invoice_no}</small>}
                    </td>
                    <td>
                      {r.name} {r.brand}
                    </td>
                    <td>
                      {Number(r.qty)} {r.unit}
                    </td>
                    <td>
                      <span className={r.status === 'selesai' ? 'badge done' : 'badge'}>
                        {r.status === 'selesai' ? 'Sudah masuk stok' : 'Menunggu harga'}
                      </span>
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
