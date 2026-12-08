import { api } from './api'
import { USE_MOCK, db, erro, wait } from './mockDb'


export async function listar(idProduto) {
  if (USE_MOCK) {
    await wait()
    return db.movimentacoes
      .filter((m) => m.id_produto === Number(idProduto))
      .sort((a, b) => b.data_hora.localeCompare(a.data_hora))
  }
  return (await api.get(`/produtos/${idProduto}/movimentacoes`)).data
}

export async function registrar(idProduto, { tipo, quantidade, observacao }) {
  if (USE_MOCK) {
    await wait()
    const p = db.produtos.find((x) => x.id_produto === Number(idProduto))
    if (!p) throw erro('Produto não encontrado.', 404)
    if (tipo !== 'ENTRADA' && tipo !== 'SAIDA') throw erro('Tipo de movimentação inválido.')
    const qtd = Number(quantidade)
    if (!Number.isInteger(qtd) || qtd <= 0) throw erro('A quantidade deve ser um número inteiro maior que zero.')
    if (tipo === 'SAIDA' && qtd > p.quantidade) throw erro(`A saída não pode ser maior que o saldo (${p.quantidade} un).`)
    p.quantidade += tipo === 'ENTRADA' ? qtd : -qtd
    const movimentacao = {
      id_movimentacao: db.seq.movimentacao++,
      id_produto: p.id_produto,
      tipo,
      quantidade: qtd,
      data_hora: new Date().toISOString(),
      observacao: observacao || '',
    }
    db.movimentacoes.push(movimentacao)
    return { movimentacao, produto: { ...p } }
  }
  const body = { tipo, quantidade: Number(quantidade), observacao: observacao || null }
  return (await api.post(`/produtos/${idProduto}/movimentacoes`, body)).data
}
