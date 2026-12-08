import { useEffect } from 'react'

export default function Modal({ titulo, subtitulo, onFechar, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onFechar()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onFechar])

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onFechar()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={titulo}>
        <button className="modal-fechar" onClick={onFechar} aria-label="Fechar">
          ×
        </button>
        <h2>{titulo}</h2>
        {subtitulo && <p className="muted">{subtitulo}</p>}
        {children}
      </div>
    </div>
  )
}
