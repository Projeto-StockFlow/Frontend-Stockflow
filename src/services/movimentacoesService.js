import { api } from './api'
import { USE_MOCK, db, erro, wait } from './mockDb'
import { listar as listarProdutos } from './produtosService'


function dataUtc(texto) {
  if (!texto) return texto
  const t = String(texto).replace(' ', 'T')
  return /[zZ]$|[+-]\d{2}:?\d{2}$/.test(t) ? t : `${t}Z`
}

function deApi(m) {
  return {
    id_movimentacao: m.id_movimentacao,
    id_produto: m.id_produto,
    tipo: String(m.tipo).toUpperCase(),
    quantidade: m.quantidade,
    data_hora: dataUtc(m.data_hora),
    observacao: m.observacao || '',
  }
}

export async function listar(idProduto) {
  if (USE_MOCK) {
    await wait()
    return db.movimentacoes
      .filter((m) => m.id_produto === Number(idProduto))
      .sort((a, b) => b.data_hora.localeCompare(a.data_hora))
  }
  try {
    const { data } = await api.get('/vendedores/movimentacoes')
    return data
      .filter((m) => m.id_produto === String(idProduto))
      .map(deApi)
      .sort((a, b) => new Date(b.data_hora) - new Date(a.data_hora))
  } catch (err) {
    if (err.status === 404) return []
    throw err
  }
}

export async function registrar(idProduto, { tipo, quantidade, observacao }) {
  if (USE_MOCK) {
    await wait()
    const p = db.produtos.find((x) => x.id_produto === Number(idProduto))
    if (!p) throw erro('Produto não encontrado.', 404)
    const qtd = Number(quantidade)
    if (!(qtd > 0)) throw erro('A quantidade deve ser maior que zero.')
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

  const { data } = await api.post(`/vendedores/movimentacoes/${idProduto}`, {
    tipo: tipo.toLowerCase(),
    quantidade: Number(quantidade),
    observacao: observacao || null,
  })

  const produto = (await listarProdutos()).find((p) => p.id_produto === String(idProduto))
  return { movimentacao: deApi(data), produto }
}
