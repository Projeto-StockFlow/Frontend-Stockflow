import { useState } from 'react'
import Modal from './Modal'
import ImagemInput from './ImagemInput'
import * as produtosService from '../services/produtosService'
import * as movimentacoesService from '../services/movimentacoesService'

const NOVO_VAZIO = { nome: '', categoria: '', descricao: '', quantidade: '1', estoque_minimo: '', imagem: null }
const inteiro = (s) => /^\d+$/.test(String(s).trim())

export default function MovimentacaoModal({ produtos, onFechar, onProdutoCriado, onMovimentacao }) {
  const [aba, setAba] = useState('novo')
  const [novo, setNovo] = useState(NOVO_VAZIO)
  const [mov, setMov] = useState({ id_produto: '', quantidade: '1', observacao: '' })
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)

  const produtoSel = produtos.find((p) => String(p.id_produto) === String(mov.id_produto))

  function trocarAba(nova) {
    setAba(nova)
    setErro('')
  }

  function alterarNovo(e) {
    setNovo({ ...novo, [e.target.name]: e.target.value })
  }

  function alterarMov(e) {
    setMov({ ...mov, [e.target.name]: e.target.value })
  }

  async function salvarNovo(e) {
    e.preventDefault()
    const nome = novo.nome.trim()
    const categoria = novo.categoria.trim()
    if (!nome) return setErro('Informe o nome do produto.')
    if (!categoria) return setErro('Informe a categoria.')
    if (!inteiro(novo.quantidade)) return setErro('A quantidade inicial deve ser um número inteiro, 0 ou mais.')
    if (novo.estoque_minimo.trim() !== '' && !inteiro(novo.estoque_minimo)) {
      return setErro('O estoque mínimo deve ser um número inteiro, 0 ou mais.')
    }

    setErro('')
    setCarregando(true)
    try {
      const produto = await produtosService.criar({
        nome,
        categoria,
        descricao: novo.descricao.trim(),
        quantidade: Number(novo.quantidade),
        estoque_minimo: novo.estoque_minimo.trim() === '' ? 0 : Number(novo.estoque_minimo),
        imagem: novo.imagem,
      })
      onProdutoCriado(produto)
      onFechar()
    } catch (err) {
      setErro(err.message)
    } finally {
      setCarregando(false)
    }
  }

  async function salvarMovimentacao(e) {
    e.preventDefault()
    const tipo = aba === 'entrada' ? 'ENTRADA' : 'SAIDA'
    if (!produtoSel) return setErro('Escolha o produto.')
    if (!inteiro(mov.quantidade) || Number(mov.quantidade) < 1) {
      return setErro('Informe uma quantidade inteira maior que zero.')
    }
    if (tipo === 'SAIDA' && Number(mov.quantidade) > produtoSel.quantidade) {
      return setErro(`A saída não pode ser maior que o saldo (${produtoSel.quantidade} un).`)
    }

    setErro('')
    setCarregando(true)
    try {
      const { produto } = await movimentacoesService.registrar(produtoSel.id_produto, {
        tipo,
        quantidade: Number(mov.quantidade),
        observacao: mov.observacao.trim(),
      })
      onMovimentacao(produto, tipo)
      onFechar()
    } catch (err) {
      setErro(err.message)
    } finally {
      setCarregando(false)
    }
  }

  return (
    <Modal
      titulo="Cadastrar movimentação"
      subtitulo="Adicione um produto novo ou registre entrada e saída de estoque."
      onFechar={onFechar}
    >
      <div className="abas tres" role="tablist">
        {[
          ['novo', 'Novo'],
          ['entrada', 'Entrada'],
          ['saida', 'Saída'],
        ].map(([id, rotulo]) => (
          <button key={id} type="button" role="tab" aria-selected={aba === id} onClick={() => trocarAba(id)}>
            {rotulo}
          </button>
        ))}
      </div>

      {erro && (
        <div className="formerr" role="alert">
          {erro}
        </div>
      )}

      {aba === 'novo' ? (
        <form onSubmit={salvarNovo} noValidate>
          <ImagemInput valor={novo.imagem} onChange={(imagem) => setNovo({ ...novo, imagem })} />

          <div className="campo" style={{ marginTop: 14 }}>
            <label htmlFor="n-nome">Nome do produto</label>
            <input id="n-nome" name="nome" value={novo.nome} onChange={alterarNovo} placeholder="Ex.: Vela aromática" maxLength={100} />
          </div>
          <div className="campo">
            <label htmlFor="n-cat">Categoria</label>
            <input id="n-cat" name="categoria" value={novo.categoria} onChange={alterarNovo} placeholder="Ex.: Decoração" maxLength={50} />
          </div>
          <div className="campo">
            <label htmlFor="n-desc">Descrição</label>
            <textarea id="n-desc" name="descricao" value={novo.descricao} onChange={alterarNovo} placeholder="Tamanho, material, cor, observações..." maxLength={300} />
          </div>
          <div className="duas">
            <div className="campo">
              <label htmlFor="n-qtd">Quantidade inicial</label>
              <input id="n-qtd" name="quantidade" type="number" min="0" step="1" value={novo.quantidade} onChange={alterarNovo} />
            </div>
            <div className="campo">
              <label htmlFor="n-min">Estoque mínimo</label>
              <input id="n-min" name="estoque_minimo" type="number" min="0" step="1" value={novo.estoque_minimo} onChange={alterarNovo} placeholder="0" />
            </div>
          </div>

          <button className="btn primario" type="submit" disabled={carregando}>
            {carregando ? 'Salvando...' : 'Adicionar ao estoque'}
          </button>
        </form>
      ) : (
        <form onSubmit={salvarMovimentacao} noValidate>
          <div className="campo">
            <label htmlFor="m-prod">Produto</label>
            <select id="m-prod" name="id_produto" value={mov.id_produto} onChange={alterarMov}>
              <option value="">Escolha o produto</option>
              {produtos.map((p) => (
                <option key={p.id_produto} value={p.id_produto}>
                  {p.nome} ({p.quantidade} un)
                </option>
              ))}
            </select>
            {produtos.length === 0 && <span className="dica">Cadastre um produto na aba Novo primeiro.</span>}
          </div>

          <div className="campo">
            <label htmlFor="m-qtd">Quantidade</label>
            <input id="m-qtd" name="quantidade" type="number" min="1" step="1" value={mov.quantidade} onChange={alterarMov} />
            {aba === 'saida' && produtoSel && <span className="dica">Disponível: {produtoSel.quantidade} un.</span>}
          </div>

          <div className="campo">
            <label htmlFor="m-obs">
              Observação <span className="dica">(opcional)</span>
            </label>
            <input id="m-obs" name="observacao" value={mov.observacao} onChange={alterarMov} maxLength={200} />
          </div>

          <button className="btn primario" type="submit" disabled={carregando}>
            {carregando ? 'Registrando...' : aba === 'entrada' ? 'Registrar entrada' : 'Registrar saída'}
          </button>
        </form>
      )}
    </Modal>
  )
}
