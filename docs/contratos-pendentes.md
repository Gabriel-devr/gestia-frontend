# Contratos a combinar com o back-end

O que as telas precisam e o `escopo.md` não define. O front-end e o mock já usam a forma descrita aqui; se a API sair diferente, mude o tipo em `src/app/core/models` e o service do módulo.

## Endpoints novos

| Método e rota                                                  | Quem pode                              | Para quê                                                                                                                                              |
| -------------------------------------------------------------- | -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `POST /api/auth/esqueci-senha` `{ email }`                     | Público                                | Pede o link de nova senha. Responde 204 mesmo se o e-mail não existir e não vale para o SuperAdmin. Depende do envio de e-mail, que ficou para depois |
| `POST /api/auth/redefinir-senha` `{ token, novaSenha }`        | Público                                | Troca a senha pelo link. 400 se o token expirou ou já foi usado                                                                                       |
| `GET /api/usuarios`                                            | Admin                                  | Lista da tela Usuários, com situação e equipes de cada pessoa                                                                                         |
| `GET /api/usuarios/opcoes`                                     | Admin, Diretor                         | Pessoas ativas da empresa que podem entrar numa equipe, só com id, nome e e-mail. Não inclui o Admin                                                  |
| `PATCH /api/usuarios/{id}/status` `{ ativo }`                  | Admin                                  | Ativa ou desativa. 409 se for a própria conta                                                                                                         |
| `GET /api/equipes`                                             | Admin (todas), Diretor (as que dirige) | Lista com direção e número de membros. Também alimenta o seletor do Admin                                                                             |
| `GET /api/equipes/{equipeId}`                                  | Admin, Diretor da equipe               | Detalhe com membros                                                                                                                                   |
| `PUT /api/equipes/{equipeId}` `{ nome, descricao }`            | Admin                                  | Edita a equipe                                                                                                                                        |
| `GET /api/equipes/{equipeId}/membros`                          | Admin, Diretor da equipe               | Membros atuais; é também a lista de responsáveis ao criar uma ação                                                                                    |
| `GET /api/equipes/{equipeId}/consultas/{id}`                   | Quem vê a consulta no histórico        | Preenche "Propor decisão a partir desta resposta"                                                                                                     |
| `GET /api/equipes/{equipeId}/consultas/sugestoes`              | Membros, Admin                         | Perguntas sugeridas (`string[]`)                                                                                                                      |
| `GET /api/equipes/{equipeId}/consultas/trechos-citados?busca=` | Membros, Admin                         | "Adicionar fonte": trechos que o assistente já citou para a pessoa                                                                                    |
| `GET /api/equipes/{equipeId}/decisoes/{id}`                    | Membros, Admin                         | Detalhe por link direto                                                                                                                               |
| `GET /api/equipes/{equipeId}/relatorios`                       | Diretor da equipe, Admin               | Lista sem o texto; está no `telas.md`, mas não no `escopo.md`                                                                                         |

## Complementos em endpoints que já existem

| Endpoint                                            | Complemento                                                                                                                                          |
| --------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `POST /api/empresas/cadastro`                       | Corpo `{ empresa: { nome, cnpj }, admin: { nome, email, senha } }`; responde como o login (`{ token, usuario }`), para a pessoa já entrar            |
| `GET /api/me`                                       | Inclui `organizacaoNome`                                                                                                                             |
| `POST /api/equipes`                                 | Aceita `membros: [{ usuarioId, papel }]`. Quem cria como Diretor entra como Diretor                                                                  |
| `POST /api/usuarios`                                | Corpo `{ nome, email, equipeId, papel, senha }`                                                                                                      |
| `PATCH /api/usuarios/{id}/senha`                    | Corpo `{ novaSenha }`; responde 204                                                                                                                  |
| Decisões, ações, documentos, consultas e relatórios | Trazem `equipeNome` e as pessoas como `{ id, nome }`: `propostaPor`, `avaliadaPor`, `responsavel`, `criadaPor`, `enviadoPor`, `usuario`, `geradoPor` |
| `GET .../decisoes`                                  | Filtros `status` e `propostaPorId`                                                                                                                   |
| `POST .../decisoes`                                 | As fontes vão como `trechoIds: []`                                                                                                                   |
| `GET .../acoes`                                     | Filtros `status` e `responsavelId`. `decisao` vem como `{ id, titulo }` ou nula                                                                      |
| `GET .../painel` (equipe)                           | Além dos totais, as listas de decisões pendentes, ações atrasadas e em andamento, e documentos com erro                                              |
| `GET /api/empresa/painel`                           | Além dos totais, os documentos com erro de indexação                                                                                                 |
| `GET /api/plataforma/empresas`                      | Filtros `status` e `busca` (nome ou CNPJ)                                                                                                            |
| Relatório                                           | Inclui `fontes`, para as citações do texto serem clicáveis                                                                                           |

## Erros

`ProblemDetails` com `status`, `title` e `detail` em português, pronto para exibir. Em validação, `errors` traz as mensagens por campo. Um `codigo` opcional identifica os casos em que a tela reage de um jeito próprio: `credenciais_invalidas`, `empresa_suspensa`, `usuario_inativo`, `cnpj_cadastrado`, `email_cadastrado`, `documento_duplicado` e `proponente_nao_avalia`.

No login, empresa suspensa e conta desativada respondem 403. Numa sessão já aberta, as duas respondem 401, e a pessoa volta ao login.

## Regras que o mock assumiu

Não estão nos documentos. Confirme antes de implementá-las na API.

- Senha com pelo menos 8 caracteres.
- Nome de equipe único dentro da empresa.
- O Admin não pode ser membro de equipe, porque já acessa todas.
- Quem sai e volta reabre o mesmo vínculo, com o papel novo.
- Só um documento vigente pode ser substituído, e um substituído não volta a vigente.
- Só uma decisão aprovada pode dar origem a ações.
- O relatório não aceita período que termina no futuro.

## Pontos em aberto

- **Senha redefinida pelo Diretor:** a regra permite alcançar um colaborador da equipe dele que dirige outra equipe. Com a senha nova, daria para entrar como essa pessoa e agir na outra equipe. Vale decidir se esse caso fica só com o Admin.
- **Último Diretor:** nada impede encerrar o vínculo do único Diretor, nem o Admin criar uma equipe sem nenhum. As decisões dela ficariam sem quem avalie.
