import EmptyState from '../components/EmptyState.jsx'
import { useEffect, useState } from 'react'
import SplitUnit from '../components/SplitUnit.jsx'
import { api } from '../lib/api.js'
import { rupiah, RupiahInput } from '../components/Rupiah.jsx'

const EMPTY = { sku: '', name: '', brand: '', unit: 'kg', avg_cost: '', sell_price: '', units: [] }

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
    const { sku, name, brand, unit, avg_cost, sell_price, units } = form
    try {
      await api(form.id ? `/products/${form.id}` : '/products', {
        method: form.id ? 'PUT' : 'POST',
        body: { sku, name, brand, unit, avg_cost, sell_price, units },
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
      {!form.id ? (
        <p>Produk baru ditambahkan lewat menu Produk masuk. Klik Ubah untuk mengatur harga jual dan satuan.</p>
      ) : (
        <form className="product" onSubmit={submit} ref={(el) => el?.scrollIntoView({ block: 'nearest' })}>
          <h3 className="form-title">Ubah produk</h3>
          {field('sku', 'Kode')}
          {field('name', 'Nama produk')}
          <label>
            Merk
            <input maxLength="100" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} />
          </label>
          {field('unit', 'Satuan dasar')}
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
          <p className={preview < 0 ? 'error' : undefined}>
            Untung per satuan: <strong>{rupiah(preview)}</strong>
            {form.last_buy_price && <small> · Beli terakhir {rupiah(form.last_buy_price)}</small>}
          </p>
          {form.units.map((u, i) => (
            <fieldset key={i} className="full unit-row">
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
                <p className="error full">Harga di bawah HPP ({rupiah(form.avg_cost * u.factor)}).</p>
              )}
            </fieldset>
          ))}
          <div className="full actions">
            <button type="button" onClick={() => setUnits([...form.units, { name: '', factor: '', sell_price: '' }])}>
              Tambah satuan lain
            </button>
            <button type="button" onClick={() => setForm(EMPTY)}>
              Batal
            </button>
            <button disabled={saving}>Simpan perubahan</button>
          </div>
        </form>
      )}
      {form.id && (
        <SplitUnit
          key={form.id}
          product={form}
          onDone={async () => {
            setForm(EMPTY)
            await load()
          }}
        />
      )}

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {!products.length ? (
        <EmptyState icon="box" title="Belum ada produk" text="Tambahkan produk lewat menu Produk masuk." />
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
                  <td>
                    {p.name} {p.brand}
                  </td>
                  <td>
                    {Number(p.stock) ? `${Number(p.stock).toLocaleString('id-ID')} ${p.unit}` : 'Habis'}
                    {p.units.map((u) => (
                      <div key={u.id}>
                        setara {(p.stock / u.factor).toLocaleString('id-ID', { maximumFractionDigits: 3 })} {u.name}
                      </div>
                    ))}
                  </td>
                  <td>{rupiah(p.avg_cost)}</td>
                  <td>{Number(p.sell_price) ? rupiah(p.sell_price) : <span className="no-price">Belum diisi</span>}</td>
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
