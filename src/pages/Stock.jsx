import EmptyState from '../components/EmptyState.jsx'
import { useEffect, useState } from 'react'
import { api } from '../lib/api.js'
import { rupiah } from '../components/Rupiah.jsx'

export default function Stock() {
  const [products, setProducts] = useState(null)
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    api('/sales/options')
      .then((d) => setProducts(d.products))
      .catch((e) => setError(e.message))
  }, [])

  if (error)
    return (
      <p className="error" role="alert">
        {error}
      </p>
    )
  if (!products) return <p>Memuat…</p>

  const shown = products.filter((p) => `${p.name} ${p.brand}`.toLowerCase().includes(search.toLowerCase()))

  return (
    <>
      <label className="toolbar">
        Cari produk
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} />
      </label>
      {!shown.length ? (
        <EmptyState icon="box" title="Tidak ada produk" text="Belum ada stok, atau pencarian tidak cocok." />
      ) : (
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Produk</th>
                <th>Stok tersedia</th>
                <th>Harga jual</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((p) => (
                <tr key={p.id}>
                  <td>
                    {p.name} {p.brand}
                  </td>
                  <td>
                    {Number(p.stock)} {p.unit}
                  </td>
                  <td>{rupiah(p.sell_price)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan="2">Total nilai jual stok</td>
                <td>{rupiah(shown.reduce((t, p) => t + p.stock * p.sell_price, 0))}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </>
  )
}
