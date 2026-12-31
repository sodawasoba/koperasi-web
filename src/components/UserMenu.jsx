import { useEffect, useRef, useState } from 'react'
import { api } from '../lib/api.js'
import Modal from './Modal.jsx'
import LogoutIcon from './LogoutIcon.jsx'

const EMPTY = { password: '', password_confirmation: '' }
const LABELS = {
  password: 'Password baru (minimal 8 karakter)',
  password_confirmation: 'Ulangi password baru',
}

export default function UserMenu({ user, onLogout }) {
  const [open, setOpen] = useState(false)
  const [modal, setModal] = useState('')
  const [form, setForm] = useState(EMPTY)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const ref = useRef(null)
  const role = user.role.replace('_', ' ')

  // Tutup menu saat klik di luar atau tekan Escape
  useEffect(() => {
    if (!open) return
    const close = (e) => {
      if (e.key === 'Escape' || (e.type === 'pointerdown' && !ref.current.contains(e.target))) setOpen(false)
    }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', close)
    }
  }, [open])

  function show(name) {
    setOpen(false)
    setForm(EMPTY)
    setError('')
    setModal(name)
  }

  async function save(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await api('/password', { method: 'PUT', body: form })
      setModal('')
    } catch (err) {
      setError(err.message)
    }
    setBusy(false)
  }

  return (
    <div className="user-menu" ref={ref}>
      <button type="button" className="user-trigger" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="avatar" aria-hidden="true">
          {user.name.charAt(0).toUpperCase()}
        </span>
        <span className="user-text">
          <strong>{user.name}</strong>
          <small>{role}</small>
        </span>
        <span aria-hidden="true">▾</span>
      </button>
      {open && (
        <div className="user-dropdown">
          <button type="button" onClick={() => show('profile')}>
            Profil
          </button>
          <button type="button" onClick={() => show('password')}>
            Ganti password
          </button>
          <button type="button" className="danger" onClick={onLogout}>
            <LogoutIcon />
            Keluar
          </button>
        </div>
      )}
      {modal === 'profile' && (
        <Modal title="Profil" onClose={() => setModal('')}>
          <dl>
            <dt>Nama</dt>
            <dd>{user.name}</dd>
            <dt>Email</dt>
            <dd>{user.email}</dd>
            <dt>Peran</dt>
            <dd className="cap">{role}</dd>
            <dt>Koperasi</dt>
            <dd>{user.cooperative ?? '-'}</dd>
            <dt>Cabang</dt>
            <dd>{user.branch ?? 'Tidak terikat cabang'}</dd>
          </dl>
        </Modal>
      )}
      {modal === 'password' && (
        <Modal title="Ganti password" onClose={() => setModal('')}>
          <form onSubmit={save}>
            {Object.entries(LABELS).map(([key, label]) => (
              <label key={key}>
                {label}
                <input
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={form[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                />
              </label>
            ))}
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
            <button disabled={busy}>Simpan password</button>
          </form>
        </Modal>
      )}
    </div>
  )
}
