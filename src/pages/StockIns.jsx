import EmptyState from '../components/EmptyState.jsx'
import { UNITS, CONVERSIONS } from '../lib/units.js'
import { useEffect, useState } from 'react'
import PendingReceipts from '../components/PendingReceipts.jsx'
import { api } from '../lib/api.js'
import SearchSelect from '../components/SearchSelect.jsx'
import { rupiah, RupiahInput } from '../components/Rupiah.jsx'

const today = () => new Date().toLocaleDateString('en-CA')
const BATAS_SELISIH = 10 // persen perubahan harga beli yang perlu dicek ulang

// Semua angka dihitung per satuan dasar, sama dengan rumus HPP di backend
function checkPrice(product, entry) {
  const factor = Number(product.units.find((u) => u.name === entry.entry_unit)?.factor ?? 1)
  const stock = Number(product.stock)
  const qty = Number(entry.qty)
  const price = Number(entry.buy_price)
  const last = Number(product.last_buy_price)
  const current = Number(product.sell_price)
  const sell = Number(entry.new_sell_price) || current
  const ready = qty > 0 && price > 0
  const newCost = ready ? (stock * Number(product.avg_cost) + qty * price) / (stock + qty * factor) : null
  const diff = price > 0 && last > 0 ? (price / factor / last - 1) * 100 : null
  const warnings = []

  if (diff !== null && Math.abs(diff) > BATAS_SELISIH)
    warnings.push(
      `Harga beli ${diff > 0 ? 'naik' : 'turun'} ${Math.abs(diff).toFixed(1)}% dari pembelian terakhir. Cek lagi harga dan satuannya.`,
    )
  if (ready) {
    const prices = [{ name: product.unit, factor: 1, sell_price: sell }, ...product.units]
    for (const u of prices) {
      if (Number(u.sell_price) > 0 && Number(u.sell_price) < newCost * u.factor)
        warnings.push(`Harga jual per ${u.name} (${rupiah(u.sell_price)}) di bawah HPP baru (${rupiah(newCost * u.factor)}).`)
    }
  }

  return { stock, last, current, sell, newCost, diff, warnings }
}

const newEntry = () => ({
  supplier_id: '',
  name: '',
  brand: '',
  unit: 'kg',
  entry_unit: '',
  qty: '',
  buy_price: '',
  new_sell_price: '',
  invoice_no: '',
  big: false,
  big_name: 'ton',
  big_factor: '',
  big_price: '',
  date: today(),
})

export default function StockIns({ role }) {
  const [pending, setPending] = useState([]) // kiriman gudang yang belum diberi harga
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

  const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase()
  // Produk yang sama dengan merk berbeda punya stok, HPP, dan harga sendiri
  const findProduct = (name, brand) => data.products.find((p) => same(p.name, name) && same(p.brand, brand))

  const selected = findProduct(entry.name, entry.brand)
  // Produk baru belum punya riwayat, jadi dibandingkan dengan isian ini saja
  const useBig = !selected && entry.big
  const bigFactor = CONVERSIONS[`${entry.big_name}/${entry.unit}`] ?? entry.big_factor
  const bigUnit = { name: entry.big_name, factor: Number(bigFactor), sell_price: entry.big_price }
  // Produk dan merk yang sama masih menunggu harga: berisiko tercatat dua kali
  const doubles = pending.filter((r) => same(r.name, entry.name) && same(r.brand, entry.brand))
  const doubleText = doubles
    .map((r) => `${r.name} ${r.brand} ${Number(r.qty)} ${r.unit} dari ${r.supplier?.name} belum diberi harga.`)
    .join('\n')

  const target =
    selected ??
    (entry.name.trim()
      ? { unit: entry.unit, units: useBig ? [bigUnit] : [], stock: 0, avg_cost: 0, sell_price: 0 }
      : null)
  const check = target && checkPrice(target, useBig ? { ...entry, entry_unit: entry.big_name } : entry)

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

      <PendingReceipts onList={setPending} onSaved={load} />

      <h2>Catat produk masuk</h2>
      <form
        className="stock-form"
        onSubmit={(e) => {
          e.preventDefault()
          if (
            doubles.length &&
            !window.confirm(`${doubleText}\n\nIsi harganya di daftar "Barang menunggu harga". Lanjutkan hanya jika ini kiriman yang BERBEDA.`)
          )
            return
          if (check?.warnings.length && !window.confirm(`${check.warnings.join('\n')}\n\nTetap simpan?`)) return
          const { big, big_name, big_factor, big_price, ...fields } = entry
          send(
            '/stock-ins',
            {
              ...fields,
              big_unit: useBig ? bigUnit : null,
              name: entry.name.trim(),
              brand: entry.brand.trim(),
              entry_unit: entry.entry_unit || null,
              new_sell_price: entry.new_sell_price || null,
              product_id: findProduct(entry.name, entry.brand)?.id ?? null,
            },
            () => setEntry(newEntry()),
            'Produk masuk disimpan.',
          )
        }}
      >
        <div className="stock-sections">
          {doubles.length > 0 && (
            <div className="debt-note" role="alert">
              <strong>Awas input dobel:</strong> {doubleText} Isi harganya di daftar <em>Barang menunggu harga</em> di atas.
            </div>
          )}
          <section>
            <h3>Informasi pembelian</h3>
            <div className="fields">
        <label>
          Supplier
          <SearchSelect
            placeholder="Cari supplier"
            value={entry.supplier_id}
            onChange={(id) => setEntry({ ...entry, supplier_id: id })}
            options={data.suppliers.map((s) => ({ id: s.id, label: s.name }))}
          />
        </label>
        {input(entry, setEntry, 'date', 'Tanggal', { type: 'date' })}
              <label>
                No. nota supplier
                <input
                  maxLength="50"
                  placeholder="Kosongkan jika tidak ada"
                  value={entry.invoice_no}
                  onChange={(e) => setEntry({ ...entry, invoice_no: e.target.value })}
                />
              </label>
            </div>
          </section>
          <section>
            <h3>Produk</h3>
            <div className="fields">
        <label>
          Produk
          <input
            required
            list="daftar-produk"
            autoComplete="off"
            value={entry.name}
            onChange={(e) => setEntry({ ...entry, name: e.target.value, entry_unit: '', new_sell_price: '' })}
          />
          <datalist id="daftar-produk">
            {[...new Set(data.products.map((p) => p.name))].map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>
        </label>
        <label>
          Merk
          <input
            list="daftar-merk"
            autoComplete="off"
            maxLength="100"
            placeholder="Kosongkan jika tanpa merk"
            value={entry.brand}
            onChange={(e) => setEntry({ ...entry, brand: e.target.value, entry_unit: '', new_sell_price: '' })}
          />
          <datalist id="daftar-merk">
            {data.products
              .filter((p) => p.brand && same(p.name, entry.name))
              .map((p) => (
                <option key={p.id} value={p.brand} />
              ))}
          </datalist>
        </label>
              {selected ? (
                <label>
                  Satuan
                  <select value={entry.entry_unit} onChange={(e) => setEntry({ ...entry, entry_unit: e.target.value })}>
                    <option value="">{selected.unit}</option>
                    {selected.units.map((u) => (
                      <option key={u.id} value={u.name}>
                        {u.name}
                      </option>
                    ))}
                  </select>
                </label>
              ) : (
                <label>
                  Satuan
                  <select required value={entry.unit} onChange={(e) => setEntry({ ...entry, unit: e.target.value })}>
                    <option value="">Pilih satuan</option>
                    {Object.entries(UNITS).map(([group, units]) => (
                      <optgroup key={group} label={group}>
                        {units.map((u) => (
                          <option key={u} value={u}>
                            {u}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </label>
              )}
              {selected && Object.keys(CONVERSIONS).some((k) => k.startsWith(`${selected.unit}/`)) && (
                <p className="convert">
                  Produk ini bersatuan dasar <strong>{selected.unit}</strong>. Untuk menjualnya dalam satuan lebih kecil,
                  buka Data produk → Ubah → Pecah satuan.
                </p>
              )}
              {!selected && role === 'manager' && (
                <label className="big-toggle">
                  <input type="checkbox" checked={entry.big} onChange={(e) => setEntry({ ...entry, big: e.target.checked })} />
                  Dibeli dalam satuan besar (misalnya ton), dijual juga per {entry.unit}
                </label>
              )}
              {useBig && (
                <>
                  <label>
                    Satuan pembelian
                    <select
                      value={entry.big_name}
                      onChange={(e) => setEntry({ ...entry, big_name: e.target.value, big_factor: '' })}
                    >
                      {Object.values(UNITS)
                        .flat()
                        .filter((u) => u !== entry.unit)
                        .map((u) => (
                          <option key={u}>{u}</option>
                        ))}
                    </select>
                  </label>
                  <label>
                    Isi 1 {entry.big_name} ({entry.unit})
                    <input
                      required
                      type="number"
                      min="1.001"
                      step="any"
                      readOnly={!!CONVERSIONS[`${entry.big_name}/${entry.unit}`]}
                      value={bigFactor}
                      onChange={(e) => setEntry({ ...entry, big_factor: e.target.value })}
                    />
                  </label>
                  <label>
                    Harga jual per {entry.big_name}
                    <RupiahInput required value={entry.big_price} onChange={(v) => setEntry({ ...entry, big_price: v })} />
                  </label>
                  {entry.qty > 0 && bigFactor > 0 && (
                    <p className="convert">
                      Stok bertambah {(entry.qty * bigFactor).toLocaleString('id-ID')} {entry.unit}. Jumlah dan harga beli
                      diisi per {entry.big_name}.
                    </p>
                  )}
                </>
              )}
            </div>
          </section>
          <section>
            <h3>Jumlah dan harga</h3>
            <div className="fields">
        {input(entry, setEntry, 'qty', 'Jumlah', { type: 'number', min: 0.001, step: '0.001' })}
        <label>
          Harga beli per satuan
          <RupiahInput required value={entry.buy_price} onChange={(v) => setEntry({ ...entry, buy_price: v })} />
        </label>
        {role === 'manager' && (
          <label>
            Harga jual baru per {target?.unit ?? 'satuan dasar'}
            <RupiahInput placeholder="Kosongkan jika tetap" value={entry.new_sell_price} onChange={(v) => setEntry({ ...entry, new_sell_price: v })} />
          </label>
        )}
            </div>
          </section>
        </div>

        <aside className="stock-summary">
          <h3>Ringkasan</h3>
          <div className="stock-total">
            <span>Total pembelian</span>
            <strong>{rupiah(entry.qty * entry.buy_price)}</strong>
          </div>
          {!check && <p className="hint">Isi nama produk untuk melihat perbandingan harga.</p>}
        {check && (
          <div className="price-check" aria-live="polite">
            <dl>
              <dt>Stok sekarang</dt>
              <dd>
                {check.stock.toLocaleString('id-ID')} {target.unit}
              </dd>
              <dt>HPP sekarang</dt>
              <dd>{rupiah(target.avg_cost)}</dd>
              <dt>Harga beli terakhir</dt>
              <dd>{check.last ? rupiah(check.last) : 'Belum ada'}</dd>
              <dt>Harga jual</dt>
              <dd>{check.current ? rupiah(check.current) : 'Belum diisi'}</dd>
              {check.diff !== null && (
                <>
                  <dt>Selisih harga beli</dt>
                  <dd>
                    {check.diff > 0 ? '+' : ''}
                    {check.diff.toFixed(1)}%
                  </dd>
                </>
              )}
              {check.newCost !== null && (
                <>
                  <dt>Perkiraan HPP baru</dt>
                  <dd>{rupiah(check.newCost)}</dd>
                  {check.sell > 0 && (
                    <>
                      <dt>Untung per {target.unit}</dt>
                      <dd>{rupiah(check.sell - check.newCost)}</dd>
                    </>
                  )}
                </>
              )}
            </dl>
            <small>Nilai HPP dan harga di atas per {target.unit}.</small>
            {check.warnings.map((w) => (
              <p key={w} className="error">
                {w}
              </p>
            ))}
          </div>
        )}
          <button disabled={busy}>Simpan produk masuk</button>
        </aside>
      </form>

      <h2>Riwayat produk masuk</h2>
      {!data.stock_ins.length ? (
        <EmptyState icon="box" title="Belum ada produk masuk" text="Riwayat akan muncul setelah barang pertama dicatat." />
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
                  <td>{s.supplier.name}
                    {s.invoice_no && <small> · Nota {s.invoice_no}</small>}</td>
                  <td>
                    {s.product.name} {s.product.brand}
                  </td>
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
