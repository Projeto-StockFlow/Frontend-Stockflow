import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

export default function PerfilMenu() {
  const { vendedor, logout } = useAuth()
  const navigate = useNavigate()
  const [aberto, setAberto] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const fora = (e) => ref.current && !ref.current.contains(e.target) && setAberto(false)
    document.addEventListener('mousedown', fora)
    return () => document.removeEventListener('mousedown', fora)
  }, [])

  function sair() {
    logout()
    navigate('/login', { replace: true })
  }

  const iniciais = (vendedor?.nome || '?')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <div className="perfil" ref={ref}>
      <button className="perfil-botao" onClick={() => setAberto(!aberto)} aria-expanded={aberto} aria-haspopup="menu">
        <span className="avatar">{iniciais}</span>
        <span className="perfil-nome">
          <small>VENDEDOR(A)</small>
          <strong>{vendedor?.nome}</strong>
        </span>
      </button>

      {aberto && (
        <div className="perfil-menu" role="menu">
          <div className="perfil-dados">
            <strong>{vendedor?.nome}</strong>
            <span>{vendedor?.nome_loja}</span>
            <span>{vendedor?.email}</span>
          </div>
          <button role="menuitem" onClick={sair}>
            Sair
          </button>
        </div>
      )}
    </div>
  )
}
