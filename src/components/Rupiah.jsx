export const rupiah = (n) => 'Rp' + Number(n).toLocaleString('id-ID', { maximumFractionDigits: 2 })

export function RupiahInput({ value, onChange, ...props }) {
  const empty = value === '' || value === undefined || value === null

  return (
    <input
      {...props}
      type="text"
      inputMode="numeric"
      value={empty ? '' : Math.round(Number(value)).toLocaleString('id-ID')}
      onChange={(e) => onChange(e.target.value.replace(/\D/g, ''))}
    />
  )
}
