import { useEffect, useMemo, useState } from 'react'
import * as produtosService from '../services/produtosService'
import TopBar from '../components/TopBar'
import MovimentacaoModal from '../components/MovimentacaoModal'
import DetalhesModal from '../components/DetalhesModal'
import EditarProdutoModal from '../components/EditarProdutoModal'
import ExcluirProdutoModal from '../components/ExcluirProdutoModal'

const normalizar = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

export default function Produtos() {
  const [produtos, setProdutos] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [busca, setBusca] = useState('')
  const [modalMov, setModalMov] = useState(false)
  // produto aberto: { id, tela: 'detalhes' | 'editar' | 'excluir' } ou null
  const [aberto, setAberto] = useState(null)
  const [aviso, setAviso] = useState('')

  useEffect(() => {
    produtosService
      .listar()
      .then(setProdutos)
      .catch((e) => setErro(e.message))
      .finally(() => setCarregando(false))
  }, [])

  useEffect(() => {
    if (!aviso) return
    const t = setTimeout(() => setAviso(''), 4000)
    return () => clearTimeout(t)
  }, [aviso])

  const filtrados = useMemo(() => {
    const q = normalizar(busca.trim())
    return produtos.filter((p) => !q || normalizar(p.nome).includes(q) || normalizar(p.categoria).includes(q))
  }, [produtos, busca])

  // Sempre o produto atual da lista (assim o modal reflete edições e movimentações)
  const produtoAberto = aberto ? produtos.find((p) => p.id_produto === aberto.id) : null

  // Totais calculados a partir dos produtos (nunca digitados à mão)
  const unidades = produtos.reduce((soma, p) => soma + p.quantidade, 0)

  function selo(p) {
    if (p.quantidade === 0) return { classe: 'zero', texto: 'Sem estoque' }
    if (produtosService.estoqueBaixo(p)) return { classe: 'baixo', texto: `Estoque baixo · ${p.quantidade} un.` }
    return { classe: '', texto: `${p.quantidade} un.` }
  }

  function produtoCriado(produto) {
    setProdutos((lista) => [...lista, produto])
    setAviso('Produto adicionado ao estoque.')
  }

  function movimentacaoRegistrada(produto, tipo) {
    setProdutos((lista) => lista.map((p) => (p.id_produto === produto.id_produto ? produto : p)))
    setAviso(`${tipo === 'ENTRADA' ? 'Entrada' : 'Saída'} registrada. Novo saldo: ${produto.quantidade} un.`)
  }

  function produtoAtualizado(produto) {
    setProdutos((lista) => lista.map((p) => (p.id_produto === produto.id_produto ? produto : p)))
    setAberto({ id: produto.id_produto, tela: 'detalhes' })
    setAviso('Produto atualizado.')
  }

  function produtoExcluido(id) {
    setProdutos((lista) => lista.filter((p) => p.id_produto !== id))
    setAberto(null)
    setAviso('Produto excluído.')
  }

  return (
    <>
      <div className="banner">
        <div className="wrap">
          <TopBar />
          <div className="toolbar">
            <input
              className="busca"
              type="search"
              placeholder="Pesquisar produtos"
              aria-label="Pesquisar produtos"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
            <button className="btn" onClick={() => setModalMov(true)}>
              + Cadastrar movimentação
            </button>
          </div>
        </div>
      </div>

      <main className="wrap">
        <h2 className="secao">Produtos em estoque</h2>
        <p className="muted">
          {produtos.length} produto(s) · {unidades} unidade(s) no total
        </p>

        {erro && <div className="formerr">{erro}</div>}
        {carregando && <p className="muted">Carregando...</p>}
        {!carregando && !erro && produtos.length === 0 && <p className="muted">Nenhum produto cadastrado ainda.</p>}
        {!carregando && produtos.length > 0 && filtrados.length === 0 && (
          <p className="muted">Nenhum produto encontrado para a busca.</p>
        )}

        <div className="grade">
          {filtrados.map((p) => {
            const s = selo(p)
            return (
              <button
                key={p.id_produto}
                type="button"
                className="produto-card"
                onClick={() => setAberto({ id: p.id_produto, tela: 'detalhes' })}
                aria-label={`Ver detalhes de ${p.nome}`}
              >
                <div className="produto-img">
                  {p.imagem ? <img src={p.imagem} alt="" /> : <span className="produto-inicial">{p.nome.charAt(0)}</span>}
                  <span className={`selo ${s.classe}`}>{s.texto}</span>
                </div>
                <div className="produto-info">
                  <h3>{p.nome}</h3>
                  <p>{p.descricao || 'Sem descrição'}</p>
                </div>
              </button>
            )
          })}
        </div>
      </main>

      {modalMov && (
        <MovimentacaoModal
          produtos={produtos}
          onFechar={() => setModalMov(false)}
          onProdutoCriado={produtoCriado}
          onMovimentacao={movimentacaoRegistrada}
        />
      )}

      {produtoAberto && aberto.tela === 'detalhes' && (
        <DetalhesModal
          produto={produtoAberto}
          onFechar={() => setAberto(null)}
          onEditar={() => setAberto({ id: aberto.id, tela: 'editar' })}
          onExcluir={() => setAberto({ id: aberto.id, tela: 'excluir' })}
        />
      )}
      {produtoAberto && aberto.tela === 'editar' && (
        <EditarProdutoModal
          produto={produtoAberto}
          onFechar={() => setAberto({ id: aberto.id, tela: 'detalhes' })}
          onSalvo={produtoAtualizado}
        />
      )}
      {produtoAberto && aberto.tela === 'excluir' && (
        <ExcluirProdutoModal
          produto={produtoAberto}
          onFechar={() => setAberto({ id: aberto.id, tela: 'detalhes' })}
          onExcluido={produtoExcluido}
        />
      )}

      {aviso && (
        <div className="toast" role="status">
          {aviso}
        </div>
      )}
    </>
  )
}
