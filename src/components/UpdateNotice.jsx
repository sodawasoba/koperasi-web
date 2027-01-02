import { useState } from 'react'
import pkg from '../../package.json'
import { UPDATES } from '../lib/updates.js'

const KEY = 'versiDilihat'

export default function UpdateNotice() {
  const [show, setShow] = useState(() => localStorage.getItem(KEY) !== pkg.version)

  if (!show) return null

  function close() {
    localStorage.setItem(KEY, pkg.version)
    setShow(false)
  }

  return (
    <div className="update-notice" role="status">
      <strong>Update baru di v{pkg.version}</strong>
      <ul>
        {UPDATES.map((u) => (
          <li key={u}>{u}</li>
        ))}
      </ul>
      <button type="button" onClick={close}>
        Mengerti
      </button>
    </div>
  )
}