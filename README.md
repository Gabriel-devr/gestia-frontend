# Gestia

Front-end da Gestia, a plataforma que guarda o conhecimento de cada equipe, liga as decisões às fontes que as embasaram e acompanha as ações que saem delas.

Angular 22, Angular Material, SCSS e TypeScript estrito. Por enquanto roda com dados simulados, sem depender do back-end.

## Como rodar

Precisa do Node 26, 24.15 ou 22.22.3 (ou mais novos dentro dessas versões).

```bash
npm install
npm start
```

Abra http://localhost:4200.

| Comando          | O que faz                                        |
| ---------------- | ------------------------------------------------ |
| `npm start`      | Servidor de desenvolvimento, com dados simulados |
| `npm run build`  | Build de produção, sem o mock                    |
| `npm test`       | Testes unitários                                 |
| `npm run lint`   | Lint, incluindo as fronteiras entre camadas      |
| `npm run format` | Formata com o Prettier                           |

## Contas de teste

Todas usam a senha `gestia123`. Para trocar de pessoa sem passar pelo login, abra **Dados de teste**, no canto inferior esquerdo.

| E-mail                     | Pessoa          | Papel                                              |
| -------------------------- | --------------- | -------------------------------------------------- |
| `helena@gestia.example`    | Helena Prado    | SuperAdmin                                         |
| `marcos@cedro.example`     | Marcos Teixeira | Admin da Cedro Logística                           |
| `renata@cedro.example`     | Renata Lopes    | Diretora de Operações                              |
| `diego@cedro.example`      | Diego Martins   | Colaborador de Operações                           |
| `camila@cedro.example`     | Camila Duarte   | Diretora de Qualidade e colaboradora de Operações  |
| `paulo@cedro.example`      | Paulo Nogueira  | Colaborador de Qualidade                           |
| `lucas@cedro.example`      | Lucas Azevedo   | Sem equipe, bom para testar "adicionar membro"     |
| `sonia@cedro.example`      | Sônia Barros    | Conta desativada: não entra                        |
| `otavio@valeverde.example` | Otávio Reis     | Admin de empresa suspensa: não entra               |
| `beatriz@aurora.example`   | Beatriz Amaral  | Admin de outra empresa, para conferir o isolamento |

### Como o mock se comporta

- Tudo fica em memória: recarregar a página volta aos dados iniciais. A sessão continua, exceto a de quem foi cadastrado durante o teste.
- Cada resposta leva 400 ms, e as permissões são conferidas como a API faria.
- Um documento enviado leva cerca de 12 s para indexar. Com "erro" no nome do arquivo, a indexação falha.
- O assistente procura palavras em comum com os documentos. "Qual é o prazo para pedir a devolução?" encontra resposta; "Qual é a política de férias?" não.
- O link de "Esqueci a senha" aparece no console do navegador, porque nenhum e-mail é enviado.

## Estrutura

```
src/
  environments/        URL da API e chave do mock
  app/
    core/              o que existe uma vez só
      models/          entidades, enums e contratos da API
      auth/            sessão, equipe selecionada e papel
      http/            interceptors e leitura de erros
      guards/          authGuard, papelSistemaGuard, papelEquipeGuard
      navegacao/       rota inicial de cada papel e título da aba
      notificacoes/    toasts
    shared/            componentes, services e utilitários de mais de um módulo
    layout/            moldura das telas e páginas de erro
    features/<modulo>/ rotas e telas do módulo
      data-access/     services que falam com a API
  mock/                API simulada
    banco/             dados de exemplo e montagem das respostas
    dominios/          rotas, um arquivo por assunto
    servidor/          roteador, permissões e erros
    troca-usuario/     painel "Dados de teste"
```

O lint garante as fronteiras:

- um módulo de `features` não importa de outro; o que for comum vai para `shared`;
- componentes não usam `HttpClient`, só os services de `data-access`;
- só `environments` importa o mock.

Use os aliases `@core`, `@shared`, `@features`, `@layout`, `@mock` e `@environments`.

### Construir uma tela

As rotas e os guards já existem. Troque `PaginaProvisoria` pelo componente da tela em `features/<modulo>/<modulo>.routes.ts` e use o service de `data-access` do módulo.

Os erros da API já são tratados: 401 volta ao login, 403 abre "Sem permissão" e os demais viram toast. Os services de formulário deixam a tela mostrar os erros de validação; use `lerProblema(erro)` para obter as mensagens por campo.

## Trocar o mock pela API

1. Em `src/environments/environment.development.ts`, mude `useMock` para `false` e ajuste `apiUrl`.
2. Em `src/environments/environment.ts`, preencha `apiUrl` com o endereço da API de produção. Vazio significa a mesma origem do site.

O build de produção não inclui o código do mock. Quando ele não for mais necessário, apague `src/mock` e a linha `carregarMock` do environment de desenvolvimento; nenhuma tela ou service muda.

O que ainda precisa ser combinado com o back-end está em [docs/contratos-pendentes.md](docs/contratos-pendentes.md).
