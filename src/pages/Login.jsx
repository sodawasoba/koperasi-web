import { useEffect, useState } from 'react'
import { api } from '../lib/api.js'
import logo from '../assets/images/logo-dark.png'

// Gambar yang tampil bergantian, urut sesuai nama file
const SLIDES = Object.values(
  import.meta.glob('../assets/images/bg*-ruangkoperasi.webp', { eager: true, import: 'default' }),
)
const JEDA = 5000 // lama tiap gambar, dalam milidetik

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [show, setShow] = useState(false)
  const [missing, setMissing] = useState({})
  const [[slide, prev], setPosisi] = useState([0, -1]) // gambar sekarang dan sebelumnya
  const pindah = (n) => setPosisi(([s, p]) => (n === s ? [s, p] : [n, s]))

  // Jeda dihitung ulang setiap kali gambar berganti, termasuk saat titik diklik
  useEffect(() => {
    if (SLIDES.length < 2) return
    const timer = setTimeout(() => pindah((slide + 1) % SLIDES.length), JEDA)
    return () => clearTimeout(timer)
  }, [slide])

  async function submit(e) {
    e.preventDefault()
    setError('')
    const empty = { email: !email.trim(), password: !password }
    setMissing(empty)
    if (empty.email || empty.password) return setError('Email dan password wajib diisi.')
    if (!e.target.elements.email.validity.valid) {
      setMissing({ email: true })
      return setError('Format email belum benar.')
    }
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
      <aside style={SLIDES.length ? { '--login-image': `url("${SLIDES[slide]}")` } : undefined}>
        {SLIDES.map((src, i) => (
          <img
            key={src}
            src={src}
            className={
              i === slide ? (prev < 0 ? 'slide active' : 'slide active masuk') : i === prev ? 'slide prev' : 'slide'
            }
            alt={i === slide ? 'Ruang Koperasi, bersama membangun kesejahteraan bersama' : ''}
          />
        ))}
        {SLIDES.length > 1 && (
          <div className="slide-dots">
            {SLIDES.map((src, i) => (
              <button
                key={src}
                type="button"
                aria-label={`Gambar ${i + 1}`}
                aria-current={i === slide}
                onClick={() => pindah(i)}
              />
            ))}
          </div>
        )}
      </aside>
      <main>
        <form onSubmit={submit} noValidate>
          <img className="login-logo" src={logo} alt="Ruang Koperasi" />
          <h1>Masuk</h1>
          <p>Gunakan akun yang diberikan pengurus.</p>
          {error && (
            <div className="login-alert" role="alert">
              <strong>Gagal masuk</strong>
              <span>{error}</span>
            </div>
          )}
          <label>
            <span>
              Email <b className="req">*</b>
            </span>
            <input
              name="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              aria-invalid={!!missing.email}
              autoFocus
              autoComplete="username"
            />
          </label>
          <label htmlFor="password">
            <span>
              Password <b className="req">*</b>
            </span>
          </label>
          <div className="password-field">
            <input
              id="password"
              type={show ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              aria-invalid={!!missing.password}
              autoComplete="current-password"
            />
            <button
              type="button"
              aria-label={show ? 'Sembunyikan password' : 'Lihat password'}
              aria-pressed={show}
              onClick={() => setShow(!show)}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
                <circle cx="12" cy="12" r="3" />
                {show && <path d="M4 4l16 16" />}
              </svg>
            </button>
          </div>
          <button disabled={loading}>{loading ? 'Memeriksa…' : 'Masuk'}</button>
        </form>
      </main>
    </div>
  )
}