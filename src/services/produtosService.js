import { api, ApiError } from './api'
import { USE_MOCK, db, erro, wait } from './mockDb'

export const estoqueBaixo = (p) => p.quantidade <= p.estoque_minimo // RN08

const IMAGENS_KEY = 'stockflow_imagens'

function lerImagens() {
  try {
    return JSON.parse(localStorage.getItem(IMAGENS_KEY)) || {}
  } catch {
    return {}
  }
}

function guardarImagem(id, imagem) {
  try {
    const todas = lerImagens()
    if (imagem) todas[id] = imagem
    else delete todas[id]
    localStorage.setItem(IMAGENS_KEY, JSON.stringify(todas))
  } catch {
    // 
  }
}

function deApi(p, imagens = lerImagens()) {
  return {
    id_produto: p.id_produto,
    nome: p.nome_produto,
    categoria: p.categoria,
    quantidade: p.quantidade,
    estoque_minimo: p.estoque_minimo,
    descricao: p.descricao,
    imagem: p.imagem ?? imagens[p.id_produto] ?? null,
  }
}

export async function listar() {
  if (USE_MOCK) {
    await wait()
    return [...db.produtos]
  }
  try {
    const { data } = await api.get('/vendedores/produtos')
    const imagens = lerImagens()
    return data.map((p) => deApi(p, imagens))
  } catch (err) {
    if (err.status === 404) return []
    throw err
  }
}

export async function buscarPorId(id) {
  if (USE_MOCK) {
    await wait()
    const p = db.produtos.find((x) => x.id_produto === Number(id))
    if (!p) throw erro('Produto não encontrado.', 404)
    return { ...p }
  }
  const produto = (await listar()).find((p) => p.id_produto === String(id))
  if (!produto) throw new ApiError('Produto não encontrado.', 404)
  return produto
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

  const quantidadeInicial = Number(dados.quantidade)


  const { data } = await api.post('/vendedores/produtos', {
    nome_produto: dados.nome,
    categoria: dados.categoria,
    quantidade: 0,
    estoque_minimo: Number(dados.estoque_minimo || 0),
    descricao: dados.descricao || '',
  })
  const produto = deApi(data)

  if (dados.imagem) {
    guardarImagem(produto.id_produto, dados.imagem)
    produto.imagem = dados.imagem
  }

  if (quantidadeInicial > 0) {
    try {
      await api.post(`/vendedores/movimentacoes/${produto.id_produto}`, {
        tipo: 'entrada',
        quantidade: quantidadeInicial,
        observacao: 'Cadastro inicial',
      })
      produto.quantidade = quantidadeInicial
    } catch {
      throw new ApiError('O produto foi criado, mas a quantidade inicial não foi registrada. Registre uma entrada manualmente.', 500)
    }
  }
  return produto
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

  const { data } = await api.patch(`/vendedores/produtos/${id}`, {
    nome_produto: dados.nome,
    categoria: dados.categoria,
    estoque_minimo: Number(dados.estoque_minimo || 0),
    descricao: dados.descricao || '',
  })
  guardarImagem(id, dados.imagem)
  return { ...deApi(data), imagem: dados.imagem || null }
}

export async function excluir(id) {
  if (USE_MOCK) {
    await wait()
    db.produtos = db.produtos.filter((x) => x.id_produto !== Number(id))
    return
  }
  await api.delete(`/vendedores/produtos/${id}`)
  guardarImagem(id, null)
}
