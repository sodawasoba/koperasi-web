import EmptyState from '../components/EmptyState.jsx'
import { useEffect, useState } from 'react'
import { api } from '../lib/api.js'
import { rupiah } from '../components/Rupiah.jsx'

const EMPTY = { name: '', phone: '', address: '' }

export default function Suppliers() {
  const [suppliers, setSuppliers] = useState([])
  const [form, setForm] = useState(EMPTY)
  const [detail, setDetail] = useState(null)
  const [error, setError] = useState('')

  const fail = (e) => setError(e.message)
  const load = () => api('/suppliers').then(setSuppliers).catch(fail)
  useEffect(() => {
    load()
  }, [])

  async function save(data) {
    setError('')
    try {
      await api(data.id ? `/suppliers/${data.id}` : '/suppliers', { method: data.id ? 'PUT' : 'POST', body: data })
      setForm(EMPTY)
      await load()
    } catch (e) {
      fail(e)
    }
  }

  const show = (s) =>
    api(`/suppliers/${s.id}`)
      .then((d) => setDetail({ ...d, name: s.name }))
      .catch(fail)

  if (detail)
    return (
      <>
        <div className="page-head">
          <button type="button" className="back" onClick={() => setDetail(null)}>
            <span aria-hidden="true">←</span> Kembali ke daftar supplier
          </button>
          <h2>{detail.name}</h2>
        </div>
        <p>
          Total pembelian: <strong>{rupiah(detail.total)}</strong>
        </p>
        {!detail.products.length && <EmptyState icon="box" title="Belum ada produk" text="Belum ada barang masuk dari supplier ini." />}
        {detail.products.map((p) => (
          <section key={p.name}>
            <h3>{p.name}</h3>
            <p>
              Dipasok {p.qty} {p.unit}, senilai {rupiah(p.total)}
            </p>
            <ul>
              {p.prices.map((x) => (
                <li key={x.supplier}>
                  {x.supplier}: {rupiah(x.price)} per {p.unit}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </>
    )

  return (
    <>
      <form
        className="product"
        onSubmit={(e) => {
          e.preventDefault()
          save(form)
        }}
      >
        <h3 className="form-title">Data supplier</h3>
        {[
          ['name', 'Nama supplier'],
          ['phone', 'Telepon'],
          ['address', 'Alamat'],
        ].map(([key, label]) => (
          <label key={key}>
            {label}
            <input
              required={key === 'name'}
              value={form[key] ?? ''}
              onChange={(e) => setForm({ ...form, [key]: e.target.value })}
            />
          </label>
        ))}
        <button>{form.id ? 'Simpan perubahan' : 'Tambah supplier'}</button>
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
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th>Nama supplier</th>
              <th>Telepon</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {suppliers.map((s) => (
              <tr key={s.id}>
                <td>
                  {s.name}
                  {!s.is_active && ' (nonaktif)'}
                </td>
                <td>{s.phone}</td>
                <td>
                  <button onClick={() => show(s)}>Detail</button> <button onClick={() => setForm(s)}>Ubah</button>{' '}
                  <button onClick={() => save({ ...s, is_active: !s.is_active })}>
                    {s.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
