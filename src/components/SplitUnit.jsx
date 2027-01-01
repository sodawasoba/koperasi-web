import { useState } from 'react'
import { api } from '../lib/api.js'
import { UNITS, CONVERSIONS } from '../lib/units.js'
import { rupiah, RupiahInput } from './Rupiah.jsx'

// Pecah satuan dasar, misalnya stok 10 ton menjadi 10.000 kg
export default function SplitUnit({ product, onDone }) {
  const [unit, setUnit] = useState('kg')
  const [custom, setCustom] = useState('')
  const [price, setPrice] = useState('')
  const [busy, setBusy] = useState(false)

  const known = CONVERSIONS[`${product.unit}/${unit}`]
  const factor = Number(known ?? custom)
  const stock = Number(product.stock) * factor

  async function submit(e) {
    e.preventDefault()
    const info = `Stok ${product.name} menjadi ${stock.toLocaleString('id-ID')} ${unit}. Tindakan ini tidak bisa dibatalkan. Lanjutkan?`
    if (!window.confirm(info)) return
    setBusy(true)
    try {
      await api(`/products/${product.id}/split`, { body: { unit, factor, sell_price: price } })
      await onDone()
    } catch {
      // pesan gagal tampil lewat notifikasi
    }
    setBusy(false)
  }

  return (
    <form className="product" onSubmit={submit}>
      <h3 className="form-title">Jual juga dalam satuan lebih kecil (sekarang: {product.unit})</h3>
      <label>
        Satuan kecil
        <select value={unit} onChange={(e) => setUnit(e.target.value)}>
          {Object.values(UNITS)
            .flat()
            .filter((u) => u !== product.unit)
            .map((u) => (
              <option key={u}>{u}</option>
            ))}
        </select>
      </label>
      <label>
        Isi 1 {product.unit} ({unit})
        <input required type="number" min="1.001" step="any" readOnly={!!known} value={known ?? custom} onChange={(e) => setCustom(e.target.value)} />
      </label>
      <label>
        Harga jual per {unit}
        <RupiahInput required value={price} onChange={setPrice} />
      </label>
      {factor > 1 && (
        <p>
          Stok menjadi <strong>{stock.toLocaleString('id-ID')} {unit}</strong>, HPP {rupiah(product.avg_cost / factor)} per {unit}
        </p>
      )}
      <button disabled={busy || !(factor > 1)}>Pecah satuan</button>
    </form>
  )
}
