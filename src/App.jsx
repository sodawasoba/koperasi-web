import { useEffect, useState } from 'react'
import { api } from './lib/api.js'
import UserMenu from './components/UserMenu.jsx'
import LogoutIcon from './components/LogoutIcon.jsx'
import Clock from './components/Clock.jsx'
import Loader, { PageLoader } from './components/Loader.jsx'
import MenuIcon from './components/MenuIcon.jsx'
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
import GoodsReceipts from './pages/GoodsReceipts.jsx'
import WarehouseStock from './pages/WarehouseStock.jsx'
import History from './pages/History.jsx'
import Branches from './pages/Branches.jsx'
import Managers from './pages/Managers.jsx'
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
  kepala_gudang: ['Stok produk', 'Terima barang', 'Stok opname'],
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

// Riwayat tampil tepat setelah Penjualan
for (const role of ['manager', 'kasir']) {
  MENU[role].splice(MENU[role].indexOf('Penjualan') + 1, 0, 'Riwayat hari ini')
  PAGES[role]['Riwayat hari ini'] = History
}

PAGES.kepala_gudang = { 'Stok produk': WarehouseStock, 'Terima barang': GoodsReceipts }
MENU.super_admin = ['Koperasi & Cabang', 'Akun Manager']
PAGES.super_admin = { 'Koperasi & Cabang': Branches, 'Akun Manager': Managers }

export default function App() {
  const [user, setUser] = useState(null)
  const [checking, setChecking] = useState(() => !!localStorage.getItem('token'))
  const [page, setPage] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [leaving, setLeaving] = useState(false)
  // pilihan sidebar diingat di browser ini
  const [hidden, setHidden] = useState(() => localStorage.getItem('sidebarHidden') === '1')

  useEffect(() => {
    if (!checking) return
    api('/me')
      .then(setUser)
      .catch((err) => err.status === 401 && localStorage.removeItem('token'))
      .finally(() => setChecking(false))
  }, [])

  function toggleSidebar() {
    localStorage.setItem('sidebarHidden', hidden ? '0' : '1')
    setHidden(!hidden)
  }

  async function logout() {
    setLeaving(true)
    // animasi tampil minimal sebentar walaupun server cepat
    await Promise.all([
      api('/logout', { method: 'POST' }).catch(() => {}),
      new Promise((done) => setTimeout(done, 1200)),
    ])
    localStorage.removeItem('token')
    setUser(null)
    setPage('')
    setLeaving(false)
  }

  if (checking) return <Loader />
  if (!user) return <Login onLogin={setUser} />

  const menu = MENU[user.role] ?? []
  const active = page || menu[0]
  const Page = PAGES[user.role]?.[active]

  const branchName = user.branch // kosong untuk super admin

  return (
    <div className={hidden ? 'shell collapsed' : 'shell'}>
      <nav>
        <img className="nav-logo" src={logo} alt="Ruang Koperasi" />
        {branchName && (
          <div className="nav-branch">
            <small>{user.cooperative}</small>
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
              title={hidden ? item : undefined}
              aria-current={item === active ? 'page' : undefined}
              onClick={() => {
                setPage(item)
                setMenuOpen(false)
              }}
            >
              <MenuIcon name={item} />
              <span className="menu-label">{item}</span>
            </button>
          ))}
          {/* <button className="out" onClick={logout}>
            <LogoutIcon />
            Keluar
          </button> */}
        </div>
      </nav>
      <div className="content">
        <header>
          <div className="header-left">
            <button
              type="button"
              className="side-toggle"
              aria-label={hidden ? 'Lebarkan sidebar' : 'Kecilkan sidebar'}
              aria-expanded={!hidden}
              title={hidden ? 'Lebarkan sidebar' : 'Kecilkan sidebar'}
              onClick={toggleSidebar}
            >
              ☰
            </button>
            <div className="page-title">
              <h1>{active}</h1>
              {branchName && <span className="branch-chip">Cabang {branchName}</span>}
            </div>
          </div>
          <div className="header-right">
            <Clock />
            <UserMenu user={user} onLogout={logout} />
          </div>
        </header>
        <main>
          {Page ? (
            <Page key={active} role={user.role} userId={user.id} />
          ) : (
            <p>Halo, {user.name}. Halaman ini belum dibuat.</p>
          )}
        </main>
        <Footer />
        <PageLoader />
        {leaving && <Loader text="Sedang keluar" />}
      </div>
    </div>
  )
}
