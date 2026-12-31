import { rupiah } from './Rupiah.jsx'
import { PAPERS } from '../lib/paper.js'

const angka = (n) => Number(n).toLocaleString('id-ID', { maximumFractionDigits: 2 })

const Row = ({ label, value, className = 'line' }) => (
  <div className={className}>
    <span>{label}</span>
    <span>{value}</span>
  </div>
)

export default function ReceiptPaper({ settings, sale }) {
  const paper = PAPERS[settings.paper_width] ?? PAPERS[58]
  const [title, ...address] = (settings.header ?? '').split('\n')
  const debt = Number(sale.total) - Number(sale.paid)

  return (
    <div className="receipt" style={{ width: `${paper.width}mm`, fontSize: paper.font }}>
      {paper.page && <style>{`@media print { @page { size: ${paper.page}; margin: 8mm; } }`}</style>}
      <p className="receipt-title">{title}</p>
      {address.length > 0 && <p>{address.join('\n')}</p>}
      <hr />
      <Row className="meta" label="No" value={sale.invoice_no} />
      <Row
        className="meta"
        label="Tgl"
        value={new Date(sale.date).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' })}
      />
      <Row className="meta" label="Kasir" value={sale.cashier} />
      <Row className="meta" label="Anggota" value={sale.member} />
      <hr />
      {sale.items.map((i) => (
        <div key={i.id} className="item">
          <div>{i.name}</div>
          <Row label={`${angka(i.unit_qty)} ${i.unit_name} x ${angka(i.unit_price)}`} value={angka(i.subtotal)} />
        </div>
      ))}
      <hr />
      <Row className="line total" label="TOTAL" value={rupiah(sale.total)} />
      <Row label="Bayar" value={rupiah(sale.paid)} />
      {debt > 0 ? (
        <Row className="line total" label="SISA UTANG" value={rupiah(debt)} />
      ) : (
        <Row label="Kembali" value={rupiah(-debt)} />
      )}
      <hr />
      <p>{settings.footer}</p>
    </div>
  )
}
