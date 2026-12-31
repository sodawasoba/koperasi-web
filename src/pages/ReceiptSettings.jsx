import { PAPERS } from '../lib/paper.js'
import { useEffect, useState } from 'react'
import { api } from '../lib/api.js'
import ReceiptPaper from '../components/ReceiptPaper.jsx'

const SAMPLE = {
  invoice_no: 'INV-CONTOH',
  date: new Date().toISOString(),
  cashier: 'Kasir',
  member: 'Nama anggota',
  total: 15000,
  paid: 20000,
  items: [{ id: 1, name: 'Contoh produk', unit_qty: 1, unit_name: 'kg', unit_price: 15000, subtotal: 15000 }],
}

export default function ReceiptSettings() {
  const [form, setForm] = useState(null)
  const [message, setMessage] = useState('')

  useEffect(() => {
    api('/receipt-settings')
      .then(setForm)
      .catch((e) => setMessage(e.message))
  }, [])

  async function submit(e) {
    e.preventDefault()
    try {
      setForm(await api('/receipt-settings', { method: 'PUT', body: form }))
      setMessage('')
    } catch (err) {
      setMessage(err.message)
    }
  }

  if (!form) return <p>{message || 'Memuat…'}</p>

  return (
    <form className="card" onSubmit={submit}>
      <h3 className="form-title">Pengaturan struk</h3>
      <label>
        Header
        <textarea rows="4" value={form.header} onChange={(e) => setForm({ ...form, header: e.target.value })} />
      </label>
      <label>
        Footer
        <textarea rows="3" value={form.footer} onChange={(e) => setForm({ ...form, footer: e.target.value })} />
      </label>
      <label>
        Lebar kertas
        <select value={form.paper_width} onChange={(e) => setForm({ ...form, paper_width: Number(e.target.value) })}>
          {Object.entries(PAPERS).map(([mm, paper]) => (
            <option key={mm} value={mm}>
              {paper.label}
            </option>
          ))}
        </select>
      </label>
      <ReceiptPaper settings={form} sale={SAMPLE} />
      {message && <p role="status">{message}</p>}
      <button>Simpan</button>
    </form>
  )
}
