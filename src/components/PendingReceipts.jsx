import { useEffect, useState } from 'react'
import { api } from '../lib/api.js'
import { RupiahInput } from './Rupiah.jsx'

// Pengingat di Dashboard: barang dari gudang yang belum diberi harga
export default function PendingReceipts({ onList, onSaved }) {
  const [list, setList] = useState([])
  const [prices, setPrices] = useState({})

  const load = () =>
    api('/warehouse/receipts')
      .then((d) => {
        const pending = d.receipts.filter((r) => r.status === 'menunggu')
        setList(pending)
        onList?.(pending)
      })
      .catch(() => {})
  useEffect(() => {
    load()
  }, [])

  const set = (id, key, value) => setPrices({ ...prices, [id]: { ...prices[id], [key]: value } })

  // pesan berhasil atau gagal tampil lewat notifikasi
  const run = (path, options) =>
    api(path, options)
      .then(load)
      .then(() => onSaved?.())
      .catch(() => {})

  if (!list.length) return null

  return (
    <section className="box">
      <h2>Barang menunggu harga ({list.length})</h2>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th>Produk</th>
              <th>Supplier</th>
              <th>Jumlah</th>
              <th>Harga beli per satuan</th>
              <th>Harga jual (opsional)</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {list.map((r) => (
              <tr key={r.id}>
                <td>
                  {r.name} {r.brand}
                </td>
                <td>
                  {r.supplier?.name}
                  {r.invoice_no && <small> · Nota {r.invoice_no}</small>}
                </td>
                <td>
                  {Number(r.qty)} {r.unit}
                </td>
                <td>
                  <RupiahInput aria-label="Harga beli" value={prices[r.id]?.buy ?? ''} onChange={(v) => set(r.id, 'buy', v)} />
                </td>
                <td>
                  <RupiahInput aria-label="Harga jual per satuan dasar" value={prices[r.id]?.sell ?? ''} onChange={(v) => set(r.id, 'sell', v)} />
                </td>
                <td className="pay-cell">
                  <button
                    disabled={!Number(prices[r.id]?.buy)}
                    onClick={() =>
                      run(`/warehouse/receipts/${r.id}/price`, {
                        body: { buy_price: prices[r.id].buy, new_sell_price: prices[r.id].sell || null },
                      })
                    }
                  >
                    Simpan
                  </button>
                  <button
                    className="reject"
                    onClick={() => window.confirm(`Tolak penerimaan ${r.name}?`) && run(`/warehouse/receipts/${r.id}`, { method: 'DELETE' })}
                  >
                    Tolak
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="hint">Harga jual diisi per satuan dasar produk.</p>
    </section>
  )
}
