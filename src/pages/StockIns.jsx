import { useEffect, useState } from 'react'
import { api } from '../lib/api.js'
import SearchSelect from '../components/SearchSelect.jsx'
import { rupiah, RupiahInput } from '../components/Rupiah.jsx'

const today = () => new Date().toLocaleDateString('en-CA')
const newEntry = () => ({
  supplier_id: '',
  name: '',
  unit: 'kg',
  entry_unit: '',
  qty: '',
  buy_price: '',
  date: today(),
})

export default function StockIns() {
  const [data, setData] = useState({ suppliers: [], products: [], stock_ins: [] })
  const [entry, setEntry] = useState(newEntry)
  const [message, setMessage] = useState({})
  const [busy, setBusy] = useState(false)

  const load = () =>
    api('/stock-ins')
      .then(setData)
      .catch((e) => setMessage({ error: e.message }))
  useEffect(() => {
    load()
  }, [])

  async function send(path, body, done, ok) {
    setBusy(true)
    setMessage({})
    try {
      done(await api(path, { body }))
      setMessage({ ok })
      await load()
    } catch (err) {
      setMessage({ error: err.message })
    }
    setBusy(false)
  }

  const findProduct = (name) => data.products.find((p) => p.name.toLowerCase() === name.trim().toLowerCase())

  const input = (state, set, key, label, props) => (
    <label>
      {label}
      <input required value={state[key]} onChange={(e) => set({ ...state, [key]: e.target.value })} {...props} />
    </label>
  )

  return (
    <>
      {message.error && (
        <p className="error" role="alert">
          {message.error}
        </p>
      )}
      {message.ok && <p role="status">{message.ok}</p>}

      <h2>Catat produk masuk</h2>
      <form
        className="product"
        onSubmit={(e) => {
          e.preventDefault()
          send(
            '/stock-ins',
            {
              ...entry,
              name: entry.name.trim(),
              entry_unit: entry.entry_unit || null,
              product_id: findProduct(entry.name)?.id ?? null,
            },
            () => setEntry(newEntry()),
            'Produk masuk disimpan.',
          )
        }}
      >
        <label>
          Supplier
          <SearchSelect
            placeholder="Cari supplier"
            value={entry.supplier_id}
            onChange={(id) => setEntry({ ...entry, supplier_id: id })}
            options={data.suppliers.map((s) => ({ id: s.id, label: s.name }))}
          />
        </label>
        <label>
          Produk
          <input
            required
            list="daftar-produk"
            autoComplete="off"
            value={entry.name}
            onChange={(e) => setEntry({ ...entry, name: e.target.value, entry_unit: '' })}
          />
          <datalist id="daftar-produk">
            {data.products.map((p) => (
              <option key={p.id} value={p.name} />
            ))}
          </datalist>
        </label>
        {entry.name.trim() && !findProduct(entry.name) && input(entry, setEntry, 'unit', 'Satuan (produk baru)')}
        {findProduct(entry.name) && (
          <label>
            Satuan
            <select value={entry.entry_unit} onChange={(e) => setEntry({ ...entry, entry_unit: e.target.value })}>
              <option value="">{findProduct(entry.name).unit}</option>
              {findProduct(entry.name).units.map((u) => (
                <option key={u.id} value={u.name}>
                  {u.name}
                </option>
              ))}
            </select>
          </label>
        )}
        {input(entry, setEntry, 'qty', 'Jumlah', { type: 'number', min: 0.001, step: '0.001' })}
        <label>
          Harga beli per satuan yang dipilih
          <RupiahInput required value={entry.buy_price} onChange={(v) => setEntry({ ...entry, buy_price: v })} />
        </label>
        {input(entry, setEntry, 'date', 'Tanggal', { type: 'date' })}
        <p>
          Total pembelian: <strong>{rupiah(entry.qty * entry.buy_price)}</strong>
        </p>
        <button disabled={busy}>Simpan produk masuk</button>
      </form>

      <h2>Riwayat produk masuk</h2>
      {!data.stock_ins.length ? (
        <p>Belum ada produk masuk.</p>
      ) : (
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Tanggal</th>
                <th>Supplier</th>
                <th>Produk</th>
                <th>Jumlah</th>
                <th>Harga beli per satuan dasar</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {data.stock_ins.map((s) => (
                <tr key={s.id}>
                  <td>{s.date.slice(0, 10)}</td>
                  <td>{s.supplier.name}</td>
                  <td>{s.product.name}</td>
                  <td>
                    {Number(s.qty)} {s.product.unit}
                  </td>
                  <td>{rupiah(s.buy_price)}</td>
                  <td>{rupiah(s.qty * s.buy_price)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan="5">Total (maks. 100 data terakhir)</td>
                <td>{rupiah(data.stock_ins.reduce((t, s) => t + s.qty * s.buy_price, 0))}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </>
  )
}
