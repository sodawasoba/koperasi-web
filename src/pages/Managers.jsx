import { useEffect, useState } from 'react'
import { api } from '../lib/api.js'

const EMPTY = { name: '', email: '', password: '', branch_id: '', is_active: true }

export default function Managers() {
  const [managers, setManagers] = useState([])
  const [branches, setBranches] = useState([])
  const [form, setForm] = useState(EMPTY)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const load = () =>
    Promise.all([api('/users'), api('/branches')])
      .then(([users, list]) => {
        setManagers(users)
        setBranches(list)
      })
      .catch((e) => setError(e.message))
  useEffect(() => {
    load()
  }, [])

  const label = (id) => {
    const b = branches.find((x) => x.id === id)
    return b ? `${b.cooperative?.name} - ${b.name}` : '-'
  }

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await api(form.id ? `/users/${form.id}` : '/users', {
        method: form.id ? 'PUT' : 'POST',
        body: { ...form, role: 'manager' },
      })
      setForm(EMPTY)
      await load()
    } catch (err) {
      setError(err.message)
    }
    setBusy(false)
  }

  const field = (key, text, props) => (
    <label>
      {text}
      <input value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} {...props} />
    </label>
  )

  return (
    <>
      <form className="product" onSubmit={submit}>
        <h3 className="form-title">{form.id ? 'Ubah akun manager' : 'Tambah akun manager'}</h3>
        {field('name', 'Nama', { required: true })}
        {field('email', 'Email', { required: true, type: 'email' })}
        {field('password', form.id ? 'Password baru (opsional)' : 'Password', {
          required: !form.id,
          type: 'password',
          minLength: 8,
          autoComplete: 'new-password',
        })}
        <label>
          Ditugaskan di
          <select required value={form.branch_id} onChange={(e) => setForm({ ...form, branch_id: e.target.value })}>
            <option value="">Pilih koperasi dan cabang</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                {label(b.id)}
              </option>
            ))}
          </select>
        </label>
        {form.id && (
          <label>
            Status
            <select value={form.is_active ? '1' : ''} onChange={(e) => setForm({ ...form, is_active: !!e.target.value })}>
              <option value="1">Aktif</option>
              <option value="">Nonaktif</option>
            </select>
          </label>
        )}
        <button disabled={busy}>{form.id ? 'Simpan perubahan' : 'Tambah manager'}</button>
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
              <th>Nama</th>
              <th>Email</th>
              <th>Koperasi - Cabang</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {managers.map((m) => (
              <tr key={m.id}>
                <td>{m.name}</td>
                <td>{m.email}</td>
                <td>{label(m.branch_id)}</td>
                <td>{m.is_active ? 'Aktif' : 'Nonaktif'}</td>
                <td>
                  <button onClick={() => setForm({ ...m, password: '', branch_id: m.branch_id ?? '' })}>Ubah</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
