# Design da Gestia

Como a interface se parece e por quê. Os valores estão em `src/styles/_tokens.scss`; os componentes, em `src/app/shared/ui`. Para ver tudo em uso, rode `npm start` e abra `/_design`, que só existe em desenvolvimento.

## Princípios

1. **A fonte é a protagonista.** Papel, marca-texto e marcador amarelo aparecem só em citações: é por eles que se reconhece uma resposta com base em documento.
2. **Neutro por padrão.** A cor aponta o próximo passo ou um status. Se tudo tem cor, nada chama atenção.
3. **Tipografia e espaço antes de caixas.** Só ganha borda o que é um objeto: card, tabela, campo.
4. **Todo bloco diz em que estado está.** Carregando, vazio, erro e pronto, com a mesma medida, para a tela não pular.
5. **O texto resolve.** O erro diz como corrigir, o vazio diz o que fazer e o botão diz o que acontece.

## Cor

| Grupo     | Tokens                                       | Uso                                            | Por quê                                              |
| --------- | -------------------------------------------- | ---------------------------------------------- | ---------------------------------------------------- |
| Destaque  | `--cor-azul*`, `--cor-foco`                  | Uma ação principal por tela, foco e item ativo | Um só destaque deixa claro onde clicar               |
| Neutros   | `--cor-tinta`, `--cor-fundo`, `--cor-borda`  | Quase toda a interface                         | Tons quentes cansam menos em leitura longa           |
| Marca     | `--cor-laranja`, `lilas`, `amarelo`, `menta` | Cabeçalho de painel, estado vazio, ilustrações | Personalidade nos começos, sem disputar com os dados |
| Semântica | `--cor-sucesso`, `aviso`, `erro`, `info`     | Status, alerta e validação                     | Texto escuro sobre fundo suave passa em contraste AA |
| Citação   | `--cor-papel`, `marca-texto`, `marcador`     | Só fontes do assistente e de decisões          | Exclusivas, para a fonte nunca parecer mais um card  |

O cabeçalho do painel da empresa é amarelo, e a tela sem empresas do SuperAdmin usa menta. O painel do Diretor também tem amarelo, e o do Colaborador, menta.

## Tipografia

| Fonte           | Uso                              | Por quê                                               |
| --------------- | -------------------------------- | ----------------------------------------------------- |
| Vollkorn 700    | Títulos de página e de bloco     | Serifa com peso de documento, a matéria do produto    |
| Instrument Sans | Todo o resto da interface        | Legível em 12 e 14 px, com números claros nas tabelas |
| Source Serif 4  | Só trechos citados de documentos | Separa o que o documento diz do que a interface diz   |

O corpo tem 14 px porque o uso é denso e em desktop; as respostas do assistente têm 17 px porque são para ler. Use os atalhos `font: var(--tipo-corpo)`, que já trazem peso, tamanho e entrelinha.

As fontes são servidas pelo próprio site, com licença OFL em `public/fontes`. As reservas do sistema foram ajustadas para a mesma largura, então a troca não move o texto.

## Espaço, forma e elevação

- **Espaço:** 4, 8, 12, 16, 24, 32, 48, 64 e 96 (`--espaco-*`). Poucos passos bastam para mostrar o que pertence a quê.
- **Raio:** 4 em marcador e dica, 8 em botão e campo, 12 em card e diálogo, 24 em bloco de marca. Cresce com o tamanho do objeto.
- **Elevação:** card e tabela são planos. Só tem sombra o que está por cima: `flutuante` em toast, dica e seletor; `sobreposta` em diálogo, painel e menu.
- **Tabela:** cabeçalho de 44 px e linhas de 56 px, para caber título e apoio sem perder densidade. Listas curtas, com texto que quebra em duas linhas, usam `espacosa`, de 73 px. Enquanto carrega, cada coluna informa a largura do esqueleto, para nada saltar.
- **Lista:** linhas dentro de uma moldura só, separadas por 1 px (`shared/ui/lista`). Serve quando cada item tem texto de tamanho variado e colunas não ajudariam, como em Minhas ações e Minhas decisões.
- **Linha de ação:** `shared/acoes` traz a linha, o seletor de status e o esqueleto, iguais em Minhas ações, em Ações da equipe e no painel. Com `comPessoas`, mostra também quem cuida da ação, com avatar de 28 px, e quem a criou.
- **Diálogo:** abre a 120 px do topo e não muda de lugar quando o conteúdo cresce.
- **Controles:** 40 px nos botões, 44 px nos campos, 52 px só nas telas de acesso.
- **Movimento:** 120 ms em cor, até 240 ms em entrada, saída sempre mais curta. Com `prefers-reduced-motion`, só a opacidade muda.

## Movimento

O movimento mostra de onde algo veio, para onde foi ou o que mudou. Fora disso, a tela troca na hora.

| O quê                               | Entrada                 | Saída                                   |
| ----------------------------------- | ----------------------- | --------------------------------------- |
| Painel do trecho                    | 240 ms, `--saida-suave` | 180 ms, `ease-in`                       |
| Histórico do Assistente             | 240 ms, `--saida-suave` | 160 ms, `ease-in`                       |
| Diálogo e véu                       | 200 ms, `--saida-suave` | 140 ms                                  |
| Menus e listas de opção             | 160 ms, `--saida-suave` | 100 ms, `ease-in`                       |
| Aviso (toast)                       | 240 ms, `--saida-suave` | 160 ms                                  |
| Resposta e avaliação que chegam     | 200 ms, só opacidade    | na hora                                 |
| Linha que entra ou sai de uma lista | 200 ms, só opacidade    | na hora; as vizinhas deslizam em 200 ms |

- **Interromper:** o que abre e fecha usa `transition` com `@starting-style`, e não `@keyframes`, para voltar de onde está. O que sai perde os cliques na hora.
- **Mudança de lugar:** chame `acomodar()`, de `shared/util`, antes de mudar os dados. O layout já nasce final e só o desenho desliza.
- **Conteúdo que chega:** use `animation: surgir 200ms ease-out` no conteúdo, nunca na moldura que já estava na tela com o esqueleto.
- **Sem movimento, de propósito:** navegação do menu, troca de aba, filtro, busca, ordenação, paginação, validação de formulário e menu da barra superior aberto pelo teclado.

## Acessibilidade

- Contraste AA em todo texto. `--cor-texto-desabilitado` é só para o que está desabilitado.
- Foco sempre visível: anel azul de 2 px, separado do elemento por um filete claro.
- Status e erro têm texto; a cor só reforça.
- Botão bloqueado por uma regra usa `bloqueado` com `appDica`, para o motivo ser lido. O `disabled` fica para quando não há o que explicar.
- Dica ligada a um chip usa `dicaClasse="dica-do-chip"`; menu de ações de uma linha usa a classe `menu-linha`, de 260 px. As duas ficam em `_material-theme.scss`.

## O que não fazer

- Dois botões azuis na mesma tela, ou azul em texto que não é ação.
- Cor de marca em botão, chip ou texto.
- Papel e marca-texto fora de citações.
- Sombra em card parado, card dentro de card, gradiente ou vidro.
- Ícone decorativo ao lado de título. Ícone tem função ou não entra.
- Status só com cor, ou rótulo só no placeholder.
- Cor, fonte ou sombra escrita direto no componente: use o token ou crie um.
