import { useEffect, useState } from 'react'
import { api } from '../lib/api.js'
import EmptyState from '../components/EmptyState.jsx'

const status = (p) =>
  Number(p.stock) <= 0 ? ['Habis', 'badge debt'] : Number(p.stock) <= Number(p.min_stock) ? ['Menipis', 'badge'] : ['Aman', 'badge done']

export default function WarehouseStock() {
  const [products, setProducts] = useState(null)
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    api('/warehouse/stock')
      .then(setProducts)
      .catch((e) => setError(e.message))
  }, [])

  if (error)
    return (
      <p className="error" role="alert">
        {error}
      </p>
    )
  if (!products) return null

  const shown = products.filter((p) => `${p.name} ${p.brand}`.toLowerCase().includes(search.toLowerCase()))
  const count = (label) => products.filter((p) => status(p)[0] === label).length

  return (
    <>
      <dl className="tiles">
        {[['Jumlah produk', products.length], ['Menipis', count('Menipis')], ['Habis', count('Habis')]].map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <label className="toolbar">
        Cari produk
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} />
      </label>
      {!shown.length ? (
        <EmptyState title="Tidak ada produk" text="Belum ada stok, atau pencarian tidak cocok." />
      ) : (
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Produk</th>
                <th>Stok</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((p) => (
                <tr key={p.id}>
                  <td>
                    {p.name} {p.brand}
                  </td>
                  <td>
                    {Number(p.stock).toLocaleString('id-ID')} {p.unit}
                  </td>
                  <td>
                    <span className={status(p)[1]}>{status(p)[0]}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
