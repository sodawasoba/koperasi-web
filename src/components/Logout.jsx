import Modal from './Modal.jsx'
import Loader from './Loader.jsx'
import LogoutIcon from './LogoutIcon.jsx'

// step: 'confirm' untuk tanya dulu, 'leaving' untuk animasi keluar
export default function Logout({ step, onCancel, onConfirm }) {
  if (step === 'confirm')
    return (
      <Modal title="Keluar dari aplikasi?" onClose={onCancel}>
        <div className="logout-confirm">
          <span className="logout-icon">
            <LogoutIcon />
          </span>
          <p>Isian yang belum disimpan akan hilang.</p>
          <div className="logout-actions">
            <button type="button" className="ghost" onClick={onCancel} autoFocus>
              Batal
            </button>
            <button type="button" className="danger" onClick={onConfirm}>
              Ya, keluar
            </button>
          </div>
        </div>
      </Modal>
    )

  if (step === 'leaving') return <Loader text="Sedang keluar" />

  return null
}
