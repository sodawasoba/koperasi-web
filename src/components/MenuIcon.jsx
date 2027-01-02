const PATHS = {
  Dashboard: 'M3 3h8v8H3zM13 3h8v5h-8zM13 12h8v9h-8zM3 15h8v6H3z',
  Supplier: 'M2 6h11v10H2zM13 10h5l3 3v3h-8M6 19a2 2 0 1 0 .01 0M17 19a2 2 0 1 0 .01 0',
  'Produk masuk': 'M12 3v11M7 10l5 5 5-5M4 17v3h16v-3',
  'Data produk': 'M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8',
  'Stok produk': 'M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8',
  'Stok opname': 'M9 4H6v17h12V4h-3M9 3h6v3H9zM9 14l2 2 4-4',
  Anggota: 'M9 11a4 4 0 1 0-.01 0M2 21v-1a6 6 0 0 1 14 0v1M16 3.5a4 4 0 0 1 0 7.5M18 14.500a6 6 0 0 1 4 5.500v1',
  Penjualan: 'M3 3h2l2.4 12h11l2-8H6M9 20h.01M18 20h.01',
  'Riwayat hari ini': 'M3 12a9 9 0 1 0 3-6.7M3 4v5h5M12 8v5l3 2',
  Laporan: 'M4 3v18h17M8 17v-5M13 17V7M18 17v-8',
  'Pengaturan struk':
    'M5 3l2 1.500L9.500 3l2.500 1.500L14.500 3 17 4.500 19 3v18l-2-1.500-2.500 1.500-2.500-1.500L9.500 21 7 19.500 5 21zM9 9h6M9 13h6',
  'Data User': 'M12 11a4 4 0 1 0-.01 0M4 21v-1a8 8 0 0 1 16 0v1',
  'Koperasi & Cabang': 'M3 21h18M5 21V8l7-5 7 5v13M10 21v-6h4v6',
  'Akun Manager': 'M10 11a4 4 0 1 0-.01 0M2 21v-1a8 8 0 0 1 11-7.400M16 18l2 2 4-4',
}

export default function MenuIcon({ name }) {
  return (
    <svg
      className="menu-icon"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={PATHS[name] ?? 'M12 12h.01'} />
    </svg>
  )
}
