import { useEffect, useState } from 'react'
import { api } from '../lib/api.js'
import EmptyState from '../components/EmptyState.jsx'

const NEW_COOP = { name: '', address: '' }

export default function Branches() {
  const [cooperatives, setCooperatives] = useState(null)
  const [branches, setBranches] = useState([])
  const [coop, setCoop] = useState(NEW_COOP)
  const [form, setForm] = useState(null) // cabang yang sedang ditambah atau diubah
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const load = () =>
    Promise.all([api('/cooperatives'), api('/branches')])
      .then(([c, b]) => {
        setCooperatives(c)
        setBranches(b)
      })
      .catch((e) => setError(e.message))
  useEffect(() => {
    load()
  }, [])

  async function send(path, method, body, done) {
    setBusy(true)
    setError('')
    try {
      await api(path, { method, body })
      done?.()
      await load()
    } catch (e) {
      setError(e.message)
    }
    setBusy(false)
  }

  function addCooperative(e) {
    e.preventDefault()
    send('/cooperatives', 'POST', coop, () => setCoop(NEW_COOP))
  }

  function saveBranch(e) {
    e.preventDefault()
    if (form.id && !form.is_active && !window.confirm('Nonaktifkan cabang? Semua penggunanya akan keluar otomatis.')) return
    send(form.id ? `/branches/${form.id}` : '/branches', form.id ? 'PUT' : 'POST', form, () => setForm(null))
  }

  function rename(c) {
    const name = window.prompt('Nama koperasi baru', c.name)?.trim()
    if (name && name !== c.name) send(`/cooperatives/${c.id}`, 'PUT', { name })
  }

  const input = (state, set, key, label, props) => (
    <label>
      {label}
      <input value={state[key] ?? ''} onChange={(e) => set({ ...state, [key]: e.target.value })} {...props} />
    </label>
  )

  return (
    <>
      <form className="product" onSubmit={addCooperative}>
        <h3 className="form-title">Langkah 1: Tambah koperasi (pusat)</h3>
        {input(coop, setCoop, 'name', 'Nama koperasi', { required: true })}
        {input(coop, setCoop, 'address', 'Alamat pusat', { maxLength: 500 })}
        <button disabled={busy}>Tambah koperasi</button>
      </form>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      {cooperatives?.length === 0 && <EmptyState title="Belum ada koperasi" text="Tambahkan koperasi terlebih dahulu." />}

      {cooperatives?.map((c) => (
        <section key={c.id} className="box">
          <div className="coop-head">
            <h2>{c.name}</h2>
            <button type="button" className="ghost" onClick={() => rename(c)}>
              Ganti nama
            </button>
            <button type="button" onClick={() => setForm({ cooperative_id: c.id, code: '', name: '', address: '', is_active: true })}>
              + Tambah cabang
            </button>
          </div>

          {form?.cooperative_id === c.id && (
            <form className="product" onSubmit={saveBranch}>
              <h3 className="form-title">
                {form.id ? 'Ubah cabang' : 'Tambah cabang'} di {c.name}
              </h3>
              {input(form, setForm, 'code', 'Kode cabang', { required: true, maxLength: 20, autoFocus: true })}
              {input(form, setForm, 'name', 'Nama cabang', { required: true })}
              {input(form, setForm, 'address', 'Alamat', { maxLength: 500 })}
              {form.id && (
                <label>
                  Status
                  <select value={form.is_active ? '1' : ''} onChange={(e) => setForm({ ...form, is_active: !!e.target.value })}>
                    <option value="1">Aktif</option>
                    <option value="">Nonaktif</option>
                  </select>
                </label>
              )}
              <button disabled={busy}>Simpan cabang</button>
              <button type="button" onClick={() => setForm(null)}>
                Batal
              </button>
            </form>
          )}

          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>Kode</th>
                  <th>Cabang</th>
                  <th>Alamat</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {branches
                  .filter((b) => b.cooperative_id === c.id)
                  .map((b) => (
                    <tr key={b.id}>
                      <td>{b.code}</td>
                      <td>{b.name}</td>
                      <td>{b.address}</td>
                      <td>
                        <span className={b.is_active ? 'badge done' : 'badge'}>{b.is_active ? 'Aktif' : 'Nonaktif'}</span>
                      </td>
                      <td>
                        <button onClick={() => setForm(b)}>Ubah</button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </>
  )
}
