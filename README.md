# StockFlow – Front-end

Interface web do **StockFlow**, um estoque digital para pequenos comércios. O vendedor cria uma conta, entra no sistema e gerencia seus produtos e as entradas e saídas de estoque.

Projeto desenvolvido para o **Trabalho Final de Programação para Internet** (IFRN, campus Pau dos Ferros, prof. Jeferson Queiroga).

> Este repositório contém apenas o **front-end**. A API está em [Backend-Stockflow](https://github.com/Projeto-StockFlow/Backend-Stockflow).

## Tecnologias

- [React](https://react.dev/) e [Vite](https://vite.dev/)
- [React Router](https://reactrouter.com/) (rotas e rota protegida)
- [Axios](https://axios-http.com/) (comunicação com a API REST)
- CSS puro, sem biblioteca de componentes
- Fontes Manrope e Space Grotesk

## Como rodar

1. Clone o repositório e entre na pasta:
   ```bash
   git clone https://github.com/Projeto-StockFlow/Frontend-Stockflow.git
   cd Frontend-Stockflow
   ```
2. Instale as dependências:
   ```bash
   npm install
   ```
3. Crie o arquivo `.env` na **raiz do projeto**, a partir do exemplo:
   ```bash
   cp .env.example .env
   ```
   No Windows (PowerShell): `copy .env.example .env`
4. Inicie o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```
5. Abra o endereço que o Vite mostrar no terminal, normalmente `http://localhost:5173`.

> O Vite só lê o `.env` ao iniciar. Se alterar o arquivo, pare o servidor (Ctrl+C) e rode `npm run dev` de novo.

### Variáveis de ambiente

| Variável | Descrição | Exemplo |
|---|---|---|
| `VITE_API_URL` | Endereço do back-end | `http://127.0.0.1:8000` |
| `VITE_USE_MOCK` | `true` usa dados falsos, sem back-end. `false` usa a API real | `false` |

### Usando com o back-end

1. Rode o back-end seguindo o README dele (a documentação das rotas fica em `http://127.0.0.1:8000/docs`).
2. No `.env` do front, deixe `VITE_USE_MOCK=false` e `VITE_API_URL` igual ao endereço do back.
3. O back-end precisa permitir a origem do front (CORS). Com o front em `http://localhost:5173`, essa origem deve estar na lista `allow_origins` do `main.py`. Abrir o front por `127.0.0.1` em vez de `localhost` conta como outra origem e será bloqueado.

### Modo de teste sem back-end

Com `VITE_USE_MOCK=true`, o front usa dados falsos em memória. Entre com:

- **E-mail:** `maria@teste.com`
- **Senha:** `123456`

Os dados do modo de teste somem ao recarregar a página.

## Scripts

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Gera a versão de produção na pasta `dist/` |
| `npm run preview` | Serve a versão de produção localmente |
| `npm run lint` | Verifica o código com o ESLint |

## Estrutura do projeto

```
src/
├── components/
│   ├── Modal.jsx                   # Modal reutilizável
│   ├── MovimentacaoModal.jsx       # Abas Novo, Entrada e Saída
│   ├── DetalhesModal.jsx           # Detalhes e histórico do produto
│   ├── EditarProdutoModal.jsx      # Edição de produto
│   ├── ExcluirProdutoModal.jsx     # Confirmação de exclusão
│   ├── ImagemInput.jsx             # Escolha e redução da imagem
│   ├── TopBar.jsx                  # Faixa superior com a loja
│   └── PerfilMenu.jsx              # Menu do vendedor
├── context/
│   └── AuthContext.jsx             # Sessão: login, cadastro, logout e token
├── pages/
│   ├── Login.jsx                   # Entrar e criar conta
│   └── Produtos.jsx                # Página principal de estoque
├── routes/
│   └── ProtectedRoute.jsx          # Bloqueia telas sem login
├── services/
│   ├── api.js                      # Axios, token e tratamento do erro 401
│   ├── authService.js              # Login e cadastro
│   ├── produtosService.js          # Produtos
│   ├── movimentacoesService.js     # Entradas e saídas
│   └── mockDb.js                   # Dados falsos do modo de teste
├── styles/global.css               # Tema escuro do protótipo
├── utils/imagem.js                 # Redução de imagens antes de guardar
├── App.jsx                         # Rotas
└── main.jsx
```

A comunicação com a API fica toda em `src/services/`. Os nomes dos campos da API (por exemplo `nome_produto`) são traduzidos ali, de modo que as telas trabalham sempre com os mesmos nomes.

## Rotas

| Rota | Tela | Acesso |
|---|---|---|
| `/login` | Entrar e criar conta | Pública |
| `/produtos` | Estoque, pesquisa e modais | Exige login |

Detalhes, cadastro, edição, entrada, saída e exclusão são modais abertos dentro de `/produtos`.

## Endpoints usados

| Ação | Rota |
|---|---|
| Criar conta | `POST /auth/create_account` |
| Entrar | `POST /auth/login` |
| Dados do vendedor | `GET /vendedores` |
| Listar produtos | `GET /vendedores/produtos` |
| Cadastrar produto | `POST /vendedores/produtos` |
| Editar produto | `PATCH /vendedores/produtos/{id}` |
| Excluir produto | `DELETE /vendedores/produtos/{id}` |
| Listar movimentações | `GET /vendedores/movimentacoes` |
| Registrar movimentação | `POST /vendedores/movimentacoes/{id}` |

Todas, exceto criar conta e entrar, enviam o token no cabeçalho `Authorization: Bearer <token>`. Uma resposta 401 encerra a sessão e leva o usuário ao login.

## Limitações conhecidas

- **Imagens dos produtos:** o back-end não armazena imagens. Elas são guardadas no navegador (localStorage) de quem as cadastrou, então aparecem apenas nesse navegador. Limpar os dados do navegador apaga as imagens, mas os produtos continuam no banco.
- **Histórico:** o back-end apaga as movimentações de um produto quando ele é excluído.

## Equipe

Front-end: Samuel ([@Samuellucasz](https://github.com/Samuellucasz)).

Back-end: Samilly ([@LaizeNobre](https://github.com/LaizeNobre)) e Lucas ([@LucasFeitosa77](https://github.com/LucasFeitosa77)).