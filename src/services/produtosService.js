import { api } from './api'
import { USE_MOCK, db, erro, wait } from './mockDb'

export const estoqueBaixo = (p) => p.quantidade <= p.estoque_minimo

export async function listar() {
  if (USE_MOCK) {
    await wait()
    return [...db.produtos]
  }
  return (await api.get('/produtos')).data
}

export async function buscarPorId(id) {
  if (USE_MOCK) {
    await wait()
    const p = db.produtos.find((x) => x.id_produto === Number(id))
    if (!p) throw erro('Produto não encontrado.', 404)
    return { ...p }
  }
  return (await api.get(`/produtos/${id}`)).data
}

export async function criar(dados) {
  if (USE_MOCK) {
    await wait()
    const p = {
      id_produto: db.seq.produto++,
      nome: dados.nome,
      categoria: dados.categoria,
      quantidade: Number(dados.quantidade),
      estoque_minimo: Number(dados.estoque_minimo || 0),
      descricao: dados.descricao || '',
      imagem: dados.imagem || null,
    }
    db.produtos.push(p)
    if (p.quantidade > 0) {
      db.movimentacoes.push({
        id_movimentacao: db.seq.movimentacao++,
        id_produto: p.id_produto,
        tipo: 'ENTRADA',
        quantidade: p.quantidade,
        data_hora: new Date().toISOString(),
        observacao: 'Cadastro inicial',
      })
    }
    return { ...p }
  }
  return (await api.post('/produtos', dados)).data
}

export async function atualizar(id, dados) {
  if (USE_MOCK) {
    await wait()
    const p = db.produtos.find((x) => x.id_produto === Number(id))
    if (!p) throw erro('Produto não encontrado.', 404)
    Object.assign(p, {
      nome: dados.nome,
      categoria: dados.categoria,
      estoque_minimo: Number(dados.estoque_minimo || 0),
      descricao: dados.descricao || '',
      imagem: dados.imagem || null,
    })
    return { ...p }
  }
  return (await api.put(`/produtos/${id}`, dados)).data
}

export async function excluir(id) {
  if (USE_MOCK) {
    await wait()
    db.produtos = db.produtos.filter((x) => x.id_produto !== Number(id))
    return
  }
  await api.delete(`/produtos/${id}`)
}
