import { useState } from 'react'
import Modal from './Modal'
import ImagemInput from './ImagemInput'
import * as produtosService from '../services/produtosService'

const inteiro = (s) => /^\d+$/.test(String(s).trim())

export default function EditarProdutoModal({ produto, onFechar, onSalvo }) {
  const [form, setForm] = useState({
    nome: produto.nome,
    categoria: produto.categoria,
    descricao: produto.descricao || '',
    estoque_minimo: String(produto.estoque_minimo ?? 0),
    imagem: produto.imagem || null,
  })
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)

  function alterar(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function salvar(e) {
    e.preventDefault()
    const nome = form.nome.trim()
    const categoria = form.categoria.trim()
    if (!nome) return setErro('Informe o nome do produto.')
    if (!categoria) return setErro('Informe a categoria.')
    if (form.estoque_minimo.trim() !== '' && !inteiro(form.estoque_minimo)) {
      return setErro('O estoque mínimo deve ser um número inteiro, 0 ou mais.')
    }

    setErro('')
    setCarregando(true)
    try {
      const atualizado = await produtosService.atualizar(produto.id_produto, {
        nome,
        categoria,
        descricao: form.descricao.trim(),
        estoque_minimo: form.estoque_minimo.trim() === '' ? 0 : Number(form.estoque_minimo),
        imagem: form.imagem,
      })
      onSalvo(atualizado)
    } catch (err) {
      setErro(err.message)
    } finally {
      setCarregando(false)
    }
  }

  return (
    <Modal titulo="Editar produto" subtitulo="Altere os campos e salve." onFechar={onFechar}>
      <form onSubmit={salvar} noValidate>
        {erro && <div className="formerr" role="alert">{erro}</div>}
        <ImagemInput valor={form.imagem} onChange={(imagem) => setForm({ ...form, imagem })} />

        <div className="campo" style={{ marginTop: 14 }}>
          <label htmlFor="e-nome">Nome do produto</label>
          <input id="e-nome" name="nome" value={form.nome} onChange={alterar} maxLength={100} />
        </div>
        <div className="campo">
          <label htmlFor="e-cat">Categoria</label>
          <input id="e-cat" name="categoria" value={form.categoria} onChange={alterar} maxLength={50} />
        </div>
        <div className="campo">
          <label htmlFor="e-desc">Descrição</label>
          <textarea id="e-desc" name="descricao" value={form.descricao} onChange={alterar} maxLength={300} />
        </div>
        <div className="duas">
          <div className="campo">
            <label htmlFor="e-qtd">Quantidade em estoque</label>
            <input id="e-qtd" value={produto.quantidade} disabled readOnly />
            <span className="dica">Muda só por entrada e saída.</span>
          </div>
          <div className="campo">
            <label htmlFor="e-min">Estoque mínimo</label>
            <input id="e-min" name="estoque_minimo" type="number" min="0" step="1" value={form.estoque_minimo} onChange={alterar} />
          </div>
        </div>

        <div className="modal-acoes">
          <button type="button" className="btn" onClick={onFechar}>Cancelar</button>
          <button type="submit" className="btn primario" disabled={carregando}>
            {carregando ? 'Salvando...' : 'Salvar alterações'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
