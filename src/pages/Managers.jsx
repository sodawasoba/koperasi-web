import { useEffect, useState } from 'react'
import { api } from '../lib/api.js'
import EmptyState from '../components/EmptyState.jsx'
import Modal from '../components/Modal.jsx'

export default function Managers() {
  const [data, setData] = useState(null)
  const [form, setForm] = useState(null)
  const [search, setSearch] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const load = () =>
    Promise.all([api('/cooperatives'), api('/branches'), api('/users')])
      .then(([cooperatives, branches, managers]) => setData({ cooperatives, branches, managers }))
      .catch((e) => setError(e.message))
  useEffect(() => {
    load()
  }, [])

  function open(values) {
    setError('')
    setForm({ name: '', email: '', password: '', is_active: true, ...values })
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
      setForm(null)
      await load()
    } catch (err) {
      setError(err.message)
    }
    setBusy(false)
  }

  if (!data)
    return error ? (
      <p className="error" role="alert">
        {error}
      </p>
    ) : null

  const { cooperatives, branches, managers } = data
  const coopName = (b) => cooperatives.find((c) => c.id === b.cooperative_id)?.name
  const of = (branch) => managers.filter((m) => m.branch_id === branch.id)
  const empty = branches.filter((b) => b.is_active && !of(b).some((m) => m.is_active)).length
  const term = search.trim().toLowerCase()
  const match = (c, b) => [c.name, b.name, ...of(b).flatMap((m) => [m.name, m.email])].join(' ').toLowerCase().includes(term)
  const groups = cooperatives
    .map((c) => ({ ...c, branches: branches.filter((b) => b.cooperative_id === c.id && match(c, b)) }))
    .filter((c) => c.branches.length)

  const input = (key, label, props) => (
    <label>
      {label}
      <input value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} {...props} />
    </label>
  )

  return (
    <>
      <dl className="tiles">
        <div>
          <dt>Total manager</dt>
          <dd>{managers.length}</dd>
        </div>
        <div>
          <dt>Manager aktif</dt>
          <dd>{managers.filter((m) => m.is_active).length}</dd>
        </div>
        <div>
          <dt>Cabang tanpa manager</dt>
          <dd className={empty ? 'error' : undefined}>{empty}</dd>
        </div>
      </dl>

      <label className="manager-search">
        Cari koperasi, cabang, atau manager
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Ketik di sini" />
      </label>

      {!groups.length && <EmptyState title="Tidak ada data" text="Tambahkan koperasi dulu, atau ubah kata pencarian." />}

      {groups.map((c) => (
        <section key={c.id} className="box">
          <h2>{c.name}</h2>
          <ul className="branch-list">
            {c.branches.map((b) => (
              <li key={b.id}>
                <div className="branch-info">
                  <strong>{b.name}</strong>
                  <small>
                    {b.code}
                    {b.is_active ? '' : ' · nonaktif'}
                  </small>
                </div>
                <div className="branch-managers">
                  {of(b).map((m) => (
                    <div key={m.id} className="manager-row">
                      <span className="avatar" aria-hidden="true">
                        {m.name.charAt(0).toUpperCase()}
                      </span>
                      <div className="manager-text">
                        <strong>{m.name}</strong>
                        <small>{m.email}</small>
                      </div>
                      <span className={m.is_active ? 'badge done' : 'badge'}>{m.is_active ? 'Aktif' : 'Nonaktif'}</span>
                      <button onClick={() => open({ ...m, password: '' })}>Ubah</button>
                    </div>
                  ))}
                  {!of(b).length && <span className="no-manager">Belum ada manager</span>}
                </div>
                <button className="add-manager" onClick={() => open({ branch_id: b.id })}>
                  + Manager
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}

      {form && (
        <Modal title={form.id ? 'Ubah akun manager' : 'Tambah akun manager'} onClose={() => setForm(null)}>
          <form onSubmit={submit}>
            <label>
              Ditugaskan di
              <select required value={form.branch_id ?? ''} onChange={(e) => setForm({ ...form, branch_id: Number(e.target.value) })}>
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {coopName(b)} - {b.name}
                  </option>
                ))}
              </select>
            </label>
            {input('name', 'Nama', { required: true })}
            {input('email', 'Email', { required: true, type: 'email' })}
            {input('password', form.id ? 'Password baru (opsional)' : 'Password (minimal 8 karakter)', {
              required: !form.id,
              type: 'password',
              minLength: 8,
              autoComplete: 'new-password',
            })}
            {form.id && (
              <label>
                Status
                <select value={form.is_active ? '1' : ''} onChange={(e) => setForm({ ...form, is_active: !!e.target.value })}>
                  <option value="1">Aktif</option>
                  <option value="">Nonaktif</option>
                </select>
              </label>
            )}
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
            <button disabled={busy}>{form.id ? 'Simpan perubahan' : 'Tambah manager'}</button>
          </form>
        </Modal>
      )}
    </>
  )
}
