import { useEffect, useRef } from 'react'

export default function Modal({ title, onClose, children }) {
  const ref = useRef(null)

  useEffect(() => {
    if (!ref.current.open) ref.current.showModal()
  }, [])

  return (
    <dialog ref={ref} className="modal" onClose={onClose} aria-label={title}>
      <header>
        <h2>{title}</h2>
        <button type="button" aria-label="Tutup" onClick={() => ref.current.close()}>
          ×
        </button>
      </header>
      {children}
    </dialog>
  )
}
