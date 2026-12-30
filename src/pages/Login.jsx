import { useState } from 'react'
import { api } from '../lib/api.js'

// Memakai glob supaya build tetap jalan walau file gambarnya belum ada
const [loginImage] = Object.values(
  import.meta.glob('../assets/images/images-login.png', { eager: true, import: 'default' }),
)

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await api('/login', { body: { email, password } })
      localStorage.setItem('token', data.token)
      onLogin(data.user)
    } catch (err) {
      setError(err.message)
      setLoading(false)
    }
  }

  return (
    <div className="login">
      <aside style={loginImage && { '--login-image': `url("${loginImage}")` }}>
        <strong>Koperasi Sejahtera</strong>
        <p>Penjualan, stok, dan tabungan anggota dalam satu tempat.</p>
      </aside>
      <main>
        <form onSubmit={submit}>
          <h1>Masuk</h1>
          <p>Gunakan akun yang diberikan pengurus.</p>
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoFocus
              autoComplete="username"
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
          </label>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <button disabled={loading}>{loading ? 'Memeriksa…' : 'Masuk'}</button>
        </form>
      </main>
    </div>
  )
}
