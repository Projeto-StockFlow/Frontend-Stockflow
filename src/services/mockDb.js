import { ApiError } from './api'

export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false'

export const wait = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms))

export function erro(mensagem, status = 400) {
  return new ApiError(mensagem, status)
}

export const db = {
  vendedores: [
    {
      id_vendedor: 1,
      nome: 'Maria Souza',
      nome_loja: 'Mercearia da Maria',
      email: 'maria@teste.com',
      senha: '123456',
      telefone: '',
    },
  ],
  produtos: [
    { id_produto: 1, nome: 'Arroz branco 5 kg', categoria: 'Grãos', quantidade: 42, estoque_minimo: 10, descricao: 'Arroz tipo 1, pacote de 5 kg.' },
    { id_produto: 2, nome: 'Feijão carioca 1 kg', categoria: 'Grãos', quantidade: 8, estoque_minimo: 15, descricao: 'Feijão carioca tipo 1, pacote de 1 kg.' },
    { id_produto: 3, nome: 'Sabão em pó 1 kg', categoria: 'Limpeza', quantidade: 3, estoque_minimo: 10, descricao: '' },
    { id_produto: 4, nome: 'Refrigerante 2 L', categoria: 'Bebidas', quantidade: 0, estoque_minimo: 12, descricao: 'Sabor cola, garrafa de 2 L.' },
  ],
  movimentacoes: [
    { id_movimentacao: 1, id_produto: 2, tipo: 'ENTRADA', quantidade: 30, data_hora: '2026-12-01T09:30:00', observacao: 'Cadastro inicial' },
    { id_movimentacao: 2, id_produto: 2, tipo: 'SAIDA', quantidade: 22, data_hora: '2026-12-05T16:10:00', observacao: 'Venda no balcão' },
  ],
  seq: { vendedor: 2, produto: 5, movimentacao: 3 },
}
