import pkg from '../../package.json'

const DEVELOPER = 'Nama Developer' // ganti dengan nama pembuat

export default function Footer() {
  return (
    <footer className="app-footer">
      <span>Ruang Koperasi v{pkg.version}</span>
      <span>Dikembangkan oleh {DEVELOPER}</span>
    </footer>
  )
}
