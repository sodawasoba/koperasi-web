import pkg from '../../package.json'

const DEVELOPER = 'sodawa.webappsolutions' // ganti dengan nama pembuat

export default function Footer() {
  return (
    <footer className="app-footer">
      <span>v{pkg.version}</span>
      <span>Dikembangkan oleh {DEVELOPER}</span>
    </footer>
  )
}
