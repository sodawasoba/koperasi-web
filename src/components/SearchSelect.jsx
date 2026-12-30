import { useState } from 'react'

const LIMIT = 50

// Dropdown yang bisa dicari. Hanya LIMIT hasil pertama yang dirender agar tetap ringan untuk ribuan data.
export default function SearchSelect({ options, value, onChange, placeholder }) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)

  const selected = options.find((o) => String(o.id) === String(value))
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const matches = options.filter((o) => words.every((w) => o.label.toLowerCase().includes(w)))
  const shown = matches.slice(0, LIMIT)

  function pick(o) {
    onChange(String(o.id))
    setQuery('')
    setOpen(false)
  }

  function onKeyDown(e) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      const step = e.key === 'ArrowDown' ? 1 : -1
      const next = open ? Math.max(0, Math.min(shown.length - 1, active + step)) : 0
      setOpen(true)
      setActive(next)
      e.currentTarget.parentNode.querySelectorAll('li[role="option"]')[next]?.scrollIntoView({ block: 'nearest' })
    } else if (e.key === 'Enter' && open) {
      e.preventDefault()
      if (shown[active]) pick(shown[active])
    } else if (e.key === 'Escape') {
      setOpen(false)
      setQuery('')
    }
  }

  return (
    <div className="combo">
      <input
        role="combobox"
        aria-expanded={open}
        autoComplete="off"
        placeholder={placeholder}
        value={open ? query : (selected?.label ?? '')}
        // Form tidak boleh terkirim sebelum ada pilihan
        ref={(el) => el?.setCustomValidity(selected ? '' : 'Pilih salah satu dari daftar.')}
        onFocus={() => {
          setOpen(true)
          setActive(0)
        }}
        onClick={() => setOpen(true)}
        onBlur={() => {
          setOpen(false)
          setQuery('')
        }}
        onChange={(e) => {
          setQuery(e.target.value)
          setOpen(true)
          setActive(0)
        }}
        onKeyDown={onKeyDown}
      />
      {open && (
        <ul role="listbox" onMouseDown={(e) => e.preventDefault()}>
          {shown.map((o, i) => (
            <li
              key={o.id}
              role="option"
              aria-selected={i === active}
              onClick={(e) => {
                e.preventDefault()
                pick(o)
              }}
            >
              {o.label}
            </li>
          ))}
          {!shown.length && <li className="note">Data tidak ditemukan.</li>}
          {matches.length > LIMIT && (
            <li className="note">{matches.length - LIMIT} data lain. Ketik lebih spesifik.</li>
          )}
        </ul>
      )}
    </div>
  )
}
