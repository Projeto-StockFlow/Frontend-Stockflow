import { useState } from 'react'
import Modal from './Modal'
import * as produtosService from '../services/produtosService'

export default function ExcluirProdutoModal({ produto, onFechar, onExcluido }) {
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)

  async function confirmar() {
    setErro('')
    setCarregando(true)
    try {
      await produtosService.excluir(produto.id_produto)
      onExcluido(produto.id_produto)
    } catch (err) {
      setErro(err.message)
      setCarregando(false)
    }
  }

  return (
    <Modal titulo="Excluir produto?" onFechar={onFechar}>
      <p className="muted" style={{ margin: '4px 0 16px' }}>
        <strong style={{ color: 'var(--fg)' }}>{produto.nome}</strong> será removido do estoque. Essa ação não pode ser desfeita.
      </p>
      {erro && <div className="formerr" role="alert">{erro}</div>}
      <div className="modal-acoes">
        <button className="btn" onClick={onFechar} disabled={carregando}>Cancelar</button>
        <button className="btn perigo" onClick={confirmar} disabled={carregando}>
          {carregando ? 'Excluindo...' : 'Excluir produto'}
        </button>
      </div>
    </Modal>
  )
}
