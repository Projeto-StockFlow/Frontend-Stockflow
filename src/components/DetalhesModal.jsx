import { useEffect, useState } from 'react'
import Modal from './Modal'
import * as produtosService from '../services/produtosService'
import * as movimentacoesService from '../services/movimentacoesService'

const formatarData = (iso) =>
  new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(
    new Date(iso),
  )

export default function DetalhesModal({ produto, onFechar, onEditar, onExcluir }) {
  const [historico, setHistorico] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')

  useEffect(() => {
    movimentacoesService
      .listar(produto.id_produto)
      .then(setHistorico)
      .catch((e) => setErro(e.message))
      .finally(() => setCarregando(false))
  }, [produto.id_produto])

  const situacao =
    produto.quantidade === 0
      ? { classe: 'zero', texto: 'Sem estoque' }
      : produtosService.estoqueBaixo(produto)
        ? { classe: 'baixo', texto: 'Estoque baixo' }
        : null

  return (
    <Modal titulo={produto.nome} subtitulo="Veja os detalhes, edite ou exclua este produto." onFechar={onFechar}>
      <div className="detalhe-img">
        {produto.imagem ? <img src={produto.imagem} alt={produto.nome} /> : <span className="produto-inicial">{produto.nome.charAt(0)}</span>}
      </div>

      <div className="detalhe-qtd">
        <div>
          <small>Quantidade em estoque</small>
          <strong>{produto.quantidade} un.</strong>
        </div>
        {situacao && <span className={`pilula ${situacao.classe}`}>{situacao.texto}</span>}
      </div>

      <dl className="detalhe-dados">
        <dt>Categoria</dt>
        <dd>{produto.categoria}</dd>
        <dt>Estoque mínimo</dt>
        <dd>{produto.estoque_minimo} un.</dd>
      </dl>

      <p className="detalhe-desc">{produto.descricao || 'Sem descrição.'}</p>

      <h3 className="detalhe-titulo">Histórico de movimentações</h3>
      {carregando && <p className="muted">Carregando...</p>}
      {erro && <div className="formerr">{erro}</div>}
      {!carregando && !erro && historico.length === 0 && <p className="muted">Nenhuma movimentação registrada ainda.</p>}
      {historico.length > 0 && (
        <ul className="hist">
          {historico.map((m) => {
            const entrada = m.tipo === 'ENTRADA'
            return (
              <li key={m.id_movimentacao}>
                <span className={`hist-icone ${entrada ? '' : 'saida'}`}>{entrada ? '↑' : '↓'}</span>
                <div>
                  <strong>{entrada ? 'Entrada' : 'Saída'}</strong>
                  <small>
                    {m.observacao ? `${m.observacao} · ` : ''}
                    {formatarData(m.data_hora)}
                  </small>
                </div>
                <span className={`hist-qtd ${entrada ? '' : 'saida'}`}>
                  {entrada ? '+' : '−'}
                  {m.quantidade} un.
                </span>
              </li>
            )
          })}
        </ul>
      )}

      <div className="modal-acoes">
        <button className="btn" onClick={onEditar}>Editar</button>
        <button className="btn perigo" onClick={onExcluir}>Excluir</button>
      </div>
    </Modal>
  )
}
