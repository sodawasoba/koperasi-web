import { rupiah } from './Rupiah.jsx'

export default function ReceiptPaper({ settings, sale }) {
  const line = (a, b) => (
    <div className="line">
      <span>{a}</span>
      <span>{b}</span>
    </div>
  )

  return (
    <div className="receipt" style={{ width: settings.paper_width === 80 ? '72mm' : '48mm' }}>
      <p>{settings.header}</p>
      <hr />
      <div>{sale.invoice_no}</div>
      <div>{new Date(sale.date).toLocaleString('id-ID')}</div>
      <div>Kasir: {sale.cashier}</div>
      <div>Anggota: {sale.member}</div>
      <hr />
      {sale.items.map((i) => (
        <div key={i.id}>
          <div>{i.name}</div>
          {line(`${Number(i.unit_qty)} ${i.unit_name} x ${rupiah(i.unit_price)}`, rupiah(i.subtotal))}
        </div>
      ))}
      <hr />
      {line('Total', rupiah(sale.total))}
      {line('Bayar', rupiah(sale.paid))}
      {line('Kembali', rupiah(sale.paid - sale.total))}
      <hr />
      <p>{settings.footer}</p>
    </div>
  )
}
