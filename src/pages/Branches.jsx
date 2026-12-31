import { useEffect, useState } from 'react'
import { api } from '../lib/api.js'

const EMPTY = { cooperative: '', code: '', name: '', address: '', is_active: true }

export default function Branches() {
  const [branches, setBranches] = useState([])
  const [form, setForm] = useState(EMPTY)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const load = () =>
    api('/branches')
      .then(setBranches)
      .catch((e) => setError(e.message))
  useEffect(() => {
    load()
  }, [])

  async function submit(e) {
    e.preventDefault()
    if (form.id && !form.is_active && !window.confirm('Nonaktifkan cabang? Semua penggunanya akan keluar otomatis.')) return
    setBusy(true)
    setError('')
    try {
      await api(form.id ? `/branches/${form.id}` : '/branches', { method: form.id ? 'PUT' : 'POST', body: form })
      setForm(EMPTY)
      await load()
    } catch (err) {
      setError(err.message)
    }
    setBusy(false)
  }

  const cooperatives = [...new Map(branches.map((b) => [b.cooperative?.id, b.cooperative?.name])).values()]

  async function rename(cooperative) {
    const name = window.prompt('Nama koperasi baru', cooperative.name)?.trim()
    if (!name || name === cooperative.name) return
    setError('')
    try {
      await api(`/cooperatives/${cooperative.id}`, { method: 'PUT', body: { name } })
      setForm(EMPTY)
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  const field = (key, label, props) => (
    <label>
      {label}
      <input value={form[key] ?? ''} onChange={(e) => setForm({ ...form, [key]: e.target.value })} {...props} />
    </label>
  )

  return (
    <>
      <form className="product" onSubmit={submit}>
        <h3 className="form-title">{form.id ? 'Ubah cabang' : 'Tambah cabang'}</h3>
        {field('cooperative', 'Nama koperasi', { required: true, list: 'daftar-koperasi', autoComplete: 'off' })}
        <datalist id="daftar-koperasi">
          {cooperatives.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
        {field('code', 'Kode cabang', { required: true, maxLength: 20 })}
        {field('name', 'Nama cabang', { required: true })}
        {field('address', 'Alamat', { maxLength: 500 })}
        {form.id && (
          <label>
            Status
            <select value={form.is_active ? '1' : ''} onChange={(e) => setForm({ ...form, is_active: !!e.target.value })}>
              <option value="1">Aktif</option>
              <option value="">Nonaktif</option>
            </select>
          </label>
        )}
        <button disabled={busy}>{form.id ? 'Simpan perubahan' : 'Tambah cabang'}</button>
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
              <th>ID</th>
              <th>Koperasi</th>
              <th>Kode</th>
              <th>Nama</th>
              <th>Alamat</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {branches.map((b) => (
              <tr key={b.id}>
                <td>{b.id}</td>
                <td>{b.cooperative?.name}</td>
                <td>{b.code}</td>
                <td>{b.name}</td>
                <td>{b.address}</td>
                <td>
                  <span className={b.is_active ? 'badge done' : 'badge'}>{b.is_active ? 'Aktif' : 'Nonaktif'}</span>
                </td>
                <td>
                  <button onClick={() => setForm({ ...b, cooperative: b.cooperative?.name ?? '' })}>Ubah</button>
                  {b.cooperative && <button onClick={() => rename(b.cooperative)}>Ganti nama koperasi</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
