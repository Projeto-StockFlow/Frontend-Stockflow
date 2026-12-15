import { useAuth } from '../context/useAuth'
import PerfilMenu from './PerfilMenu'

export default function TopBar() {
  const { vendedor } = useAuth()
  return (
    <div className="topbar">
      <div className="loja">
        <span className="loja-logo">
          <img src="/logo.png" alt="" onError={(e) => (e.currentTarget.style.display = 'none')} />
        </span>
        <div>
          <small>ESTOQUE</small>
          <strong>{vendedor?.nome_loja}</strong>
        </div>
      </div>
      <PerfilMenu />
    </div>
  )
}
