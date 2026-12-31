import pkg from '../../package.json'

const DEVELOPER = 'sodawa web development' // ganti dengan nama pembuat

export default function Footer() {
  return (
    <footer className="app-footer">
      <span>Ruang Koperasi v{pkg.version}</span>
      <span>Dikembangkan oleh {DEVELOPER}</span>
    </footer>
  )
}
