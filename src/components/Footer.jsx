import { useEffect, useRef, useState } from 'react'
import pkg from '../../package.json'

const DEVELOPER = 'sodawa.webappsolutions'
const DEVELOPER_URL = 'https://domain-developer.com' // ganti dengan alamat website developer

// Tambahkan update baru di sini
const UPDATES = [
  'Menu kepala gudang: stok produk dan terima barang',
  'Nomor nota supplier dan pencegahan input dobel',
  'Koperasi pusat, cabang, dan akun manager',
  'Bayar sebagian dan pengingat utang anggota',
  'Riwayat penjualan hari ini dan cetak ulang struk',
  'Satuan besar (ton ke kg) dan merk produk',
  'Tampilan responsif dan sidebar ringkas',
]

export default function Footer() {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  // Tutup saat klik di luar atau tekan Escape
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

  return (
    <footer className="app-footer">
      <div className="version" ref={ref}>
        <button type="button" className="developer-link" aria-expanded={open} onClick={() => setOpen(!open)}>
          v{pkg.version}
        </button>
        {open && (
          <div className="version-tip">
            <strong>Update di v{pkg.version}</strong>
            <ul>
              {UPDATES.map((u) => (
                <li key={u}>{u}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <span>
        Dikembangkan oleh{' '}
        <a className="developer-link" href={DEVELOPER_URL} target="_blank" rel="noopener noreferrer">
          {DEVELOPER}
        </a>
      </span>
    </footer>
  )
}