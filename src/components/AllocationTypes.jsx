import { useState } from 'react'
import { api } from '../lib/api.js'
import Modal from './Modal.jsx'

// Manager menambah jenis pembagian sendiri; tiga jenis bawaan tidak bisa diubah
export default function AllocationTypes({ onChanged }) {
  const [types, setTypes] = useState(null)
  const [name, setName] = useState('')
  const [error, setError] = useState('')

  const load = () => api('/allocation-types').then(setTypes)

  async function run(path, options) {
    setError('')
    try {
      await api(path, options)
      setName('')
      await load()
      await onChanged?.()
    } catch (e) {
      setError(e.message)
    }
  }

  function rename(t) {
    const next = window.prompt('Nama pembagian', t.name)?.trim()
    if (next && next !== t.name) run(`/allocation-types/${t.id}`, { method: 'PUT', body: { name: next } })
  }

  return (
    <>
      <button type="button" className="manage-types" onClick={() => load().catch((e) => setError(e.message))}>
        + Jenis pembagian
      </button>
      {types && (
        <Modal title="Jenis pembagian" onClose={() => setTypes(null)}>
          <ul className="type-list">
            {types.map((t) => (
              <li key={t.id}>
                <span className={t.is_active ? undefined : 'off'}>{t.name}</span>
                {!t.branch_id ? (
                  <small>Bawaan</small>
                ) : (
                  <>
                    <button type="button" onClick={() => rename(t)}>
                      Ubah
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        run(`/allocation-types/${t.id}`, { method: 'PUT', body: { name: t.name, is_active: !t.is_active } })
                      }
                    >
                      {t.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                    </button>
                  </>
                )}
              </li>
            ))}
          </ul>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              run('/allocation-types', { body: { name } })
            }}
          >
            <label>
              Nama pembagian baru
              <input required maxLength="50" placeholder="Contoh: Dana sosial" value={name} onChange={(e) => setName(e.target.value)} />
            </label>
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
            <button>Tambah</button>
          </form>
        </Modal>
      )}
    </>
  )
}
