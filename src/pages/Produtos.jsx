import { useEffect, useMemo, useState } from 'react'
import * as produtosService from '../services/produtosService'
import TopBar from '../components/TopBar'
import MovimentacaoModal from '../components/MovimentacaoModal'

const normalizar = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

export default function Produtos() {
  const [produtos, setProdutos] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [busca, setBusca] = useState('')
  const [modalMov, setModalMov] = useState(false)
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

  const unidades = produtos.reduce((soma, p) => soma + (Number(p.quantidade) || 0), 0)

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
              <article key={p.id_produto} className="produto-card">
                <div className="produto-img">
                  {p.imagem ? <img src={p.imagem} alt={p.nome} /> : <span className="produto-inicial">{p.nome.charAt(0)}</span>}
                  <span className={`selo ${s.classe}`}>{s.texto}</span>
                </div>
                <div className="produto-info">
                  <h3>{p.nome}</h3>
                  <p>{p.descricao || 'Sem descrição'}</p>
                </div>
              </article>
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

      {aviso && (
        <div className="toast" role="status">
          {aviso}
        </div>
      )}
    </>
  )
}
