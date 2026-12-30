import { useEffect, useState } from 'react'
import { api } from '../lib/api.js'
import { rupiah, RupiahInput } from '../components/Rupiah.jsx'

const EMPTY = { sku: '', name: '', unit: 'kg', avg_cost: '', sell_price: '', units: [] }

export default function Products() {
  const [products, setProducts] = useState([])
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const load = () =>
    api('/products')
      .then((d) => {
        setProducts(d.products)
      })
      .catch((e) => setError(e.message))

  useEffect(() => {
    load()
  }, [])

  const preview = form.sell_price - form.avg_cost
  const hasStock = Number(form.stock) > 0

  const setUnits = (units) => setForm({ ...form, units })
  const setUnit = (i, change) => setUnits(form.units.map((u, x) => (x === i ? { ...u, ...change } : u)))

  const field = (key, label, props) => (
    <label>
      {label}
      <input required value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} {...props} />
    </label>
  )

  function edit(p) {
    setError('')
    setForm(p)
  }

  async function submit(e) {
    e.preventDefault()
    setSaving(true)
    setError('')
    const { sku, name, unit, avg_cost, sell_price, units } = form
    try {
      await api(form.id ? `/products/${form.id}` : '/products', {
        method: form.id ? 'PUT' : 'POST',
        body: { sku, name, unit, avg_cost, sell_price, units },
      })
      setForm(EMPTY)
      await load()
    } catch (err) {
      setError(err.message)
    }
    setSaving(false)
  }

  return (
    <>
      <form className="product" onSubmit={submit}>
        {field('sku', 'Kode')}
        {field('name', 'Nama produk')}
        {field('unit', 'Satuan')}
        <label>
          HPP per satuan
          <RupiahInput
            required
            disabled={hasStock}
            value={form.avg_cost}
            onChange={(v) => setForm({ ...form, avg_cost: v })}
          />
        </label>
        <label>
          Harga jual
          <RupiahInput required value={form.sell_price} onChange={(v) => setForm({ ...form, sell_price: v })} />
        </label>
        {form.units.map((u, i) => (
          <fieldset key={i}>
            <legend>Satuan lain</legend>
            <label>
              Nama satuan
              <input required value={u.name} onChange={(e) => setUnit(i, { name: e.target.value })} />
            </label>
            <label>
              Isi dalam {form.unit}
              <input
                required
                type="number"
                min="0.001"
                step="0.001"
                value={u.factor}
                onChange={(e) => setUnit(i, { factor: e.target.value, sell_price: e.target.value * form.sell_price })}
              />
            </label>
            <label>
              Harga jual
              <RupiahInput required value={u.sell_price} onChange={(v) => setUnit(i, { sell_price: v })} />
            </label>
            <button type="button" onClick={() => setUnits(form.units.filter((_, x) => x !== i))}>
              Hapus satuan
            </button>
            {u.sell_price !== '' && Number(u.sell_price) < form.avg_cost * u.factor && (
              <p className="error">Harga di bawah HPP ({rupiah(form.avg_cost * u.factor)}).</p>
            )}
          </fieldset>
        ))}
        <button type="button" onClick={() => setUnits([...form.units, { name: '', factor: '', sell_price: '' }])}>
          Tambah satuan lain
        </button>
        {form.last_buy_price && (
          <p>
            Harga beli terakhir: {rupiah(form.last_buy_price)} per {form.unit}
          </p>
        )}
        <p className={preview < 0 ? 'error' : undefined}>
          Keuntungan per satuan: <strong>{rupiah(preview)}</strong>
        </p>
        <button disabled={saving}>{form.id ? 'Simpan perubahan' : 'Tambah produk'}</button>
        {form.id && (
          <button type="button" onClick={() => setForm(EMPTY)}>
            Batal
          </button>
        )}
      </form>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {!products.length ? (
        <p>Belum ada produk. Isi formulir untuk menambahkan.</p>
      ) : (
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Produk</th>
                <th>Stok</th>
                <th>HPP / satuan</th>
                <th>Harga jual / satuan</th>
                <th>Nilai stok (HPP)</th>
                <th>Nilai jual stok</th>
                <th>Potensi keuntungan</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>{p.name}</td>
                  <td>
                    {Number(p.stock) ? `${Number(p.stock).toLocaleString('id-ID')} ${p.unit}` : 'Habis'}
                    {p.units.map((u) => (
                      <div key={u.id}>
                        setara {(p.stock / u.factor).toLocaleString('id-ID', { maximumFractionDigits: 3 })} {u.name}
                      </div>
                    ))}
                  </td>
                  <td>{rupiah(p.avg_cost)}</td>
                  <td>{rupiah(p.sell_price)}</td>
                  <td>{rupiah(p.stock * p.avg_cost)}</td>
                  <td>{Number(p.sell_price) ? rupiah(p.stock * p.sell_price) : 'Belum ada harga jual'}</td>
                  <td>{Number(p.sell_price) ? rupiah(p.stock * (p.sell_price - p.avg_cost)) : '-'}</td>
                  <td>
                    <button onClick={() => edit(p)}>Ubah</button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan="4">Total</td>
                <td>{rupiah(products.reduce((t, p) => t + p.stock * p.avg_cost, 0))}</td>
                <td>{rupiah(products.reduce((t, p) => t + p.stock * p.sell_price, 0))}</td>
                <td>
                  {rupiah(
                    products.reduce(
                      (t, p) => t + (Number(p.sell_price) ? p.stock * (p.sell_price - p.avg_cost) : 0),
                      0,
                    ),
                  )}
                </td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </>
  )
}
