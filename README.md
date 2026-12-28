# Gestia

Front-end da Gestia, a plataforma que guarda o conhecimento de cada equipe, liga as decisões às fontes que as embasaram e acompanha as ações que saem delas.

Angular 22, Angular Material, SCSS e TypeScript estrito. Usa a API da Gestia e também roda com dados simulados.

## Como o sistema funciona

1. A empresa se cadastra, e o admin cria as equipes e cadastra as pessoas.
2. O diretor envia os documentos da equipe e define qual versão está valendo.
3. Qualquer pessoa da equipe pergunta ao assistente. Ele responde só com base nesses documentos e cita o trecho e a página. Sem evidência, diz que não encontrou.
4. A partir da resposta, a pessoa propõe uma decisão, já ligada às fontes.
5. O diretor aprova ou rejeita. Quem propôs não avalia a própria proposta.
6. A decisão aprovada vira ações, com responsável e prazo.
7. O relatório do período reúne as decisões, as ações e os documentos.

| Papel       | Onde atua                | O que faz                                                         |
| ----------- | ------------------------ | ----------------------------------------------------------------- |
| SuperAdmin  | Plataforma               | Ativa e suspende empresas, sem ver o conteúdo delas               |
| Admin       | Empresa                  | Cuida das equipes, das pessoas e dos documentos de toda a empresa |
| Diretor     | Equipes que dirige       | Cuida dos documentos, avalia decisões, cria ações e relatórios    |
| Colaborador | Equipes de que participa | Consulta o assistente, propõe decisões e executa ações            |

Diretor e Colaborador são papéis por equipe: a mesma pessoa pode dirigir uma e colaborar em outra. O menu acompanha a equipe selecionada.

## Como rodar

Precisa do Node 26, 24.15 ou 22.22.3 (ou mais novos dentro dessas versões).

```bash
npm install
npm start
```

Abra http://localhost:4200. A API precisa estar rodando em http://localhost:5000: o `proxy.conf.json` leva `/api` até ela. Para usar só o front, veja [Dados simulados](#dados-simulados).

| Comando          | O que faz                                       |
| ---------------- | ----------------------------------------------- |
| `npm start`      | Servidor de desenvolvimento, ligado à API local |
| `npm run build`  | Build de produção, sem o mock                   |
| `npm test`       | Testes unitários                                |
| `npm run lint`   | Lint, incluindo as fronteiras entre camadas     |
| `npm run format` | Formata com o Prettier                          |

## Dados simulados

Para trabalhar sem a API, mude `useMock` para `true` em `src/environments/environment.development.ts`.

- O conteúdo é o das telas do design, com as datas movidas para perto de hoje.
- Tudo fica em memória: recarregar a página volta aos dados iniciais. A sessão continua, exceto a de quem foi cadastrado durante o teste.
- Cada resposta leva 400 ms, e as permissões são conferidas como a API faria.
- Um documento enviado leva cerca de 12 s para indexar. Com "erro" no nome do arquivo, a indexação falha.
- O assistente procura palavras em comum com os documentos. "Quem aprova um aditivo de contrato?" encontra resposta; "Qual é o limite de diária em viagem internacional?" não.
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

O layout dá 40 px de margem ao conteúdo. Uma tela que precise ir até as bordas declara `data: { semMargem: true }` na rota. O menu de cada papel fica em `layout/navegacao/menus.ts`.

Os erros da API já são tratados: no 401, o token de acesso é renovado e o pedido, repetido uma vez; se a sessão acabou, a pessoa volta ao login. O 403 abre "Sem permissão" e os demais viram toast. Os services de formulário deixam a tela mostrar os erros de validação; use `lerProblema(erro)` para obter as mensagens por campo.

## Ligação com a API

O site e a API precisam estar na mesma origem, com `apiUrl` vazio: a sessão é renovada por um cookie que o navegador só envia assim. Em desenvolvimento, o `proxy.conf.json` cuida disso; em produção, a hospedagem do site precisa levar `/api` à API.

O build de produção não inclui o código do mock. Quando ele não for mais necessário, apague `src/mock` e a linha `carregarMock` do environment de desenvolvimento; nenhuma tela ou service muda.

O que ainda precisa ser combinado com o back-end está em [docs/contratos-pendentes.md](docs/contratos-pendentes.md).
