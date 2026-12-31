import { useEffect, useState } from 'react'
import { api } from '../lib/api.js'

const EMPTY = { name: '', email: '', password: '', role: 'kasir', is_active: true }
const ROLES = { manager: 'Manager', kasir: 'Kasir', kepala_gudang: 'Kepala gudang' }

export default function Users({ role, userId }) {
  const isSuper = role === 'super_admin'
  // Manager hanya mengatur kasir dan kepala gudang, serta akunnya sendiri
  const canEdit = (u) => isSuper || u.role !== 'manager' || u.id === userId
  const [users, setUsers] = useState([])
  const [form, setForm] = useState(EMPTY)
  const [search, setSearch] = useState('')
  const [message, setMessage] = useState({})
  const [busy, setBusy] = useState(false)

  const load = () =>
    api('/users')
      .then(setUsers)
      .catch((e) => setMessage({ error: e.message }))
  useEffect(() => {
    load()
  }, [])

  async function save(data, ok) {
    setBusy(true)
    setMessage({})
    try {
      await api(data.id ? `/users/${data.id}` : '/users', { method: data.id ? 'PUT' : 'POST', body: data })
      setForm(EMPTY)
      setMessage({ ok })
      await load()
    } catch (err) {
      setMessage({ error: err.message })
    }
    setBusy(false)
  }

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })
  const shown = users.filter((u) => `${u.name} ${u.email}`.toLowerCase().includes(search.trim().toLowerCase()))

  return (
    <>
      <form
        className="product"
        onSubmit={(e) => {
          e.preventDefault()
          save(form, form.id ? 'Perubahan akun disimpan.' : 'Akun dibuat.')
        }}
      >
        <h3 className="form-title">{form.id ? 'Ubah akun' : 'Tambah akun'}</h3>
        <label>
          Nama
          <input required value={form.name} onChange={set('name')} />
        </label>
        <label>
          Email
          <input required type="email" autoComplete="off" value={form.email} onChange={set('email')} />
        </label>
        <label>
          {form.id ? 'Password baru (opsional)' : 'Password (min. 8 karakter)'}
          <input
            required={!form.id}
            type="password"
            minLength={8}
            autoComplete="new-password"
            value={form.password}
            onChange={set('password')}
          />
        </label>
        <label>
          Role
          <select value={form.role} onChange={set('role')}>
            {Object.entries(ROLES)
              .filter(([value]) => isSuper || (form.id === userId ? value === 'manager' : value !== 'manager'))
              .map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <button disabled={busy}>{form.id ? 'Simpan perubahan' : 'Buat akun'}</button>
        {form.id && (
          <button type="button" onClick={() => setForm(EMPTY)}>
            Batal
          </button>
        )}
      </form>

      {message.error && (
        <p className="error" role="alert">
          {message.error}
        </p>
      )}

      <label className="toolbar">
        Cari pengguna
        <input type="search" placeholder="Nama atau email" value={search} onChange={(e) => setSearch(e.target.value)} />
      </label>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th>Nama</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((u) => (
              <tr key={u.id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>{ROLES[u.role]}</td>
                <td>
                  <span className={u.is_active ? 'badge done' : 'badge'}>{u.is_active ? 'Aktif' : 'Nonaktif'}</span>
                </td>
                <td>
                  {canEdit(u) && (
                    <>
                  <button onClick={() => setForm({ ...u, is_active: !!u.is_active, password: '' })}>Ubah</button>{' '}
                  <button
                    disabled={busy}
                    onClick={() =>
                      save({ ...u, is_active: !u.is_active }, u.is_active ? 'Akun dinonaktifkan.' : 'Akun diaktifkan.')
                    }
                  >
                    {u.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                  </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
