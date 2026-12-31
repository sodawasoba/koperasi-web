import { useEffect, useState } from 'react'
import { api } from './lib/api.js'
import UserMenu from './components/UserMenu.jsx'
import LogoutIcon from './components/LogoutIcon.jsx'
import Clock from './components/Clock.jsx'
import Loader, { PageLoader } from './components/Loader.jsx'
import Footer from './components/Footer.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Users from './pages/Users.jsx'
import Login from './pages/Login.jsx'
import Members from './pages/Members.jsx'
import ReceiptSettings from './pages/ReceiptSettings.jsx'
import Report from './pages/Report.jsx'
import Sales from './pages/Sales.jsx'
import Stock from './pages/Stock.jsx'
import Products from './pages/Products.jsx'
import Suppliers from './pages/Suppliers.jsx'
import StockIns from './pages/StockIns.jsx'
import Branches from './pages/Branches.jsx'
import logo from './assets/images/logo.png'

const MENU = {
  manager: [
    'Dashboard',
    'Supplier',
    'Produk masuk',
    'Data produk',
    'Anggota',
    'Penjualan',
    'Laporan',
    'Pengaturan struk',
    'Pengguna',
  ],
  kasir: ['Penjualan', 'Stok produk'],
  kepala_gudang: ['Stok produk', 'Produk masuk', 'Stok opname'],
}

// Halaman yang sudah dibuat, per role. Menu tanpa halaman menampilkan keterangan "belum dibuat".
const PAGES = {
  manager: {
    Dashboard,
    Pengguna: Users,
    Supplier: Suppliers,
    'Produk masuk': StockIns,
    'Data produk': Products,
    Anggota: Members,
    Penjualan: Sales,
    Laporan: Report,
    'Pengaturan struk': ReceiptSettings,
  },
  kasir: {
    Penjualan: Sales,
    'Stok produk': Stock,
  },
}

MENU.super_admin = ['Cabang', ...MENU.manager]
PAGES.super_admin = { Cabang: Branches, ...PAGES.manager }

export default function App() {
  const [branches, setBranches] = useState([])
  const [branchId, setBranchId] = useState(() => localStorage.getItem('branchId') || '')
  const [user, setUser] = useState(null)
  const [checking, setChecking] = useState(() => !!localStorage.getItem('token'))
  const [page, setPage] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    if (!checking) return
    api('/me')
      .then(setUser)
      .catch((err) => err.status === 401 && localStorage.removeItem('token'))
      .finally(() => setChecking(false))
  }, [])

  function chooseBranch(id) {
    id ? localStorage.setItem('branchId', id) : localStorage.removeItem('branchId')
    setBranchId(String(id))
  }

  // Daftar cabang untuk super admin; pilihan yang tidak valid diganti cabang pertama
  async function loadBranches() {
    const list = await api('/branches').catch(() => [])
    setBranches(list)
    const saved = localStorage.getItem('branchId')
    if (list.length && !list.some((b) => String(b.id) === saved)) chooseBranch(list[0].id)
  }

  useEffect(() => {
    if (user?.role === 'super_admin') loadBranches()
    else if (user) chooseBranch('')
  }, [user])

  async function logout() {
    await api('/logout', { method: 'POST' }).catch(() => {})
    localStorage.removeItem('token')
    chooseBranch('')
    setBranches([])
    setUser(null)
    setPage('')
  }

  if (checking) return <Loader />
  if (!user) return <Login onLogin={setUser} />

  const menu = MENU[user.role] ?? []
  const active = page || menu[0]
  const Page = PAGES[user.role]?.[active]

  const branchName =
    user.role === 'super_admin' ? branches.find((b) => String(b.id) === branchId)?.name : user.branch

  return (
    <div className="shell">
      <nav>
        <img className="nav-logo" src={logo} alt="Ruang Koperasi" />
        {branchName && (
          <div className="nav-branch">
            <small>Cabang</small>
            <strong>{branchName}</strong>
          </div>
        )}
        <button
          type="button"
          className="nav-toggle"
          aria-label="Menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? '✕' : '☰'}
        </button>
        <div className={menuOpen ? 'nav-items open' : 'nav-items'}>
          {menu.map((item) => (
            <button
              key={item}
              aria-current={item === active ? 'page' : undefined}
              onClick={() => {
                setPage(item)
                setMenuOpen(false)
              }}
            >
              {item}
            </button>
          ))}
          <button className="out" onClick={logout}>
            <LogoutIcon />
            Keluar
          </button>
        </div>
      </nav>
      <div className="content">
        <header>
          <div className="page-title">
            <h1>{active}</h1>
            {branchName && <span className="branch-chip">Cabang {branchName}</span>}
          </div>
          <div className="header-right">
            {user.role === 'super_admin' && (
              <select
                className="branch-select"
                aria-label="Cabang yang dikelola"
                value={branchId}
                onChange={(e) => chooseBranch(e.target.value)}
              >
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                    {b.is_active ? '' : ' (nonaktif)'}
                  </option>
                ))}
              </select>
            )}
            <Clock />
            <UserMenu user={user} onLogout={logout} />
          </div>
        </header>
        <main>
          {!Page ? (
            <p>Halo, {user.name}. Halaman ini belum dibuat.</p>
          ) : user.role === 'super_admin' && !branchId ? (
            <p>Memuat cabang…</p>
          ) : (
            // key membuat halaman dimuat ulang saat cabang diganti
            <Page key={branchId} role={user.role} userId={user.id} onBranchesChanged={loadBranches} />
          )}
        </main>
        <Footer />
        <PageLoader />
      </div>
    </div>
  )
}
