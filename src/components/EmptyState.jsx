const ICONS = {
  box: 'M21 8l-9-5-9 5v8l9 5 9-5V8zM3 8l9 5 9-5M12 13v8',
  check: 'M22 11.5V12a10 10 0 1 1-5.9-9.1M22 4L12 14l-3-3',
  cart: 'M3 3h2l2.4 12.4a1 1 0 0 0 1 .8h9.200a1 1 0 0 0 1-.8L20 7H6M9 21h.01M18 21h.01',
}

export default function EmptyState({ icon = 'box', title, text }) {
  return (
    <div className="empty-state">
      <span className="empty-icon">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d={ICONS[icon]} />
        </svg>
      </span>
      <strong>{title}</strong>
      {text && <p>{text}</p>}
    </div>
  )
}
