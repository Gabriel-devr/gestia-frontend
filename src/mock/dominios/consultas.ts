import type { Id, Perguntar } from '@core/models';
import type { BancoMock } from '../banco/banco';
import { agora } from '../banco/datas';
import type { LinhaConsulta, LinhaTrecho } from '../banco/tabelas';
import { maisRecentes, statusIndexacao, verConsulta, verTrechos } from '../banco/visoes';
import type { Contexto } from '../servidor/contexto';
import { naoEncontrado, obrigatorio, validar } from '../servidor/erros';
import { criado, rota, type Rota } from '../servidor/roteador';

const NAO_ENCONTREI = 'Não encontrei essa informação nos documentos vigentes da equipe.';

const PALAVRAS_VAZIAS = new Set(
  'qual quais como quando onde quem para pela pelo pelas pelos sobre deve devo devem preciso precisa fazer feito esta este esse essa isso cada mais menos entre depois antes mesmo todo toda tenho temos posso pode empresa equipe documento funciona existe'.split(
    ' ',
  ),
);

/** Radicais das palavras que importam, para "devolver" casar com "devolução". */
function radicais(texto: string): Set<string> {
  const palavras = texto
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .split(/[^a-z0-9]+/);
  return new Set(
    palavras.filter((p) => p.length > 3 && !PALAVRAS_VAZIAS.has(p)).map((p) => p.slice(0, 5)),
  );
}

/**
 * Troca a busca vetorial por palavras em comum. Só olha documentos vigentes e indexados da
 * equipe e devolve vazio quando a semelhança é fraca, para o "não encontrei" aparecer.
 */
function buscarTrechos(banco: BancoMock, equipeId: Id, pergunta: string): LinhaTrecho[] {
  const procurados = radicais(pergunta);
  if (!procurados.size) return [];

  const pontuados = banco.trechos
    .filter((t) => t.equipeId === equipeId)
    .flatMap((trecho) => {
      const documento = banco.documentos.find((d) => d.id === trecho.documentoId);
      if (documento?.status !== 'Vigente' || statusIndexacao(documento) !== 'Indexado') return [];
      const presentes = radicais(`${documento.titulo} ${trecho.conteudo} ${trecho.afirmacao}`);
      const pontos = [...procurados].filter((r) => presentes.has(r)).length;
      return { trecho, pontos };
    })
    .sort((a, b) => b.pontos - a.pontos);

  const melhor = pontuados[0]?.pontos ?? 0;
  if (melhor < Math.min(2, procurados.size) || melhor / procurados.size < 0.5) return [];
  return pontuados
    .filter(({ pontos }) => pontos === melhor)
    .slice(0, 3)
    .map(({ trecho }) => trecho);
}

/** O colaborador vê só as próprias consultas; Diretor e Admin, as da equipe. */
function visiveis(ctx: Contexto): LinhaConsulta[] {
  const equipe = ctx.exigirLeitura();
  const veTodas = ctx.ehAdmin || ctx.dirige(equipe.id);
  return ctx.banco.consultas
    .filter((c) => c.equipeId === equipe.id && (veTodas || c.usuarioId === ctx.usuario.id))
    .sort(maisRecentes);
}

export const rotasConsultas: Rota[] = [
  rota('POST', '/equipes/:equipeId/consultas', 'empresa', (ctx) => {
    const equipe = ctx.exigirLeitura();
    const { pergunta = '' } = ctx.corpo<Perguntar>();
    validar({ pergunta: obrigatorio(pergunta, 'Escreva sua pergunta.') });

    const trechos = buscarTrechos(ctx.banco, equipe.id, pergunta);
    const consulta: LinhaConsulta = {
      id: ctx.banco.novoId(),
      usuarioId: ctx.usuario.id,
      equipeId: equipe.id,
      pergunta: pergunta.trim(),
      resposta: trechos.length
        ? trechos.map((t, i) => t.afirmacao.replace(/\.$/, ` [${i + 1}].`)).join(' ')
        : NAO_ENCONTREI,
      trechoIds: trechos.map((t) => t.id),
      criadoEm: agora(),
    };
    ctx.banco.consultas.push(consulta);
    return criado(verConsulta(ctx.banco, consulta));
  }),

  rota('GET', '/equipes/:equipeId/consultas', 'empresa', (ctx) =>
    visiveis(ctx).map((c) => verConsulta(ctx.banco, c)),
  ),

  rota('GET', '/equipes/:equipeId/consultas/sugestoes', 'empresa', (ctx) => {
    const equipe = ctx.exigirLeitura();
    const titulos = ctx.banco.documentos
      .filter((d) => d.equipeId === equipe.id && d.status === 'Vigente')
      .filter((d) => statusIndexacao(d) === 'Indexado')
      .map((d) => PERGUNTAS_POR_DOCUMENTO.find(([trecho]) => d.titulo.includes(trecho))?.[1]);
    return titulos.filter((p) => p !== undefined).slice(0, 4);
  }),

  rota('GET', '/equipes/:equipeId/consultas/trechos-citados', 'empresa', (ctx) => {
    const equipe = ctx.exigirLeitura();
    const minhas = ctx.banco.consultas.filter(
      (c) => c.equipeId === equipe.id && c.usuarioId === ctx.usuario.id,
    );
    const busca = ctx.filtro('busca')?.trim().toLowerCase() ?? '';
    return verTrechos(ctx.banco, [...new Set(minhas.flatMap((c) => c.trechoIds))]).filter((t) =>
      `${t.documentoTitulo} ${t.trecho}`.toLowerCase().includes(busca),
    );
  }),

  rota('GET', '/equipes/:equipeId/consultas/:id', 'empresa', (ctx) => {
    const consulta = visiveis(ctx).find((c) => c.id === ctx.param('id'));
    if (!consulta) throw naoEncontrado('Esta consulta');
    return verConsulta(ctx.banco, consulta);
  }),
];

const PERGUNTAS_POR_DOCUMENTO: readonly (readonly [string, string])[] = [
  ['devolução', 'Qual é o prazo para pedir a devolução de uma mercadoria?'],
  ['rotas', 'O que fazer quando uma rota atrasa mais de 40 minutos?'],
  ['carregamento', 'Qual é o peso máximo por doca no carregamento?'],
  ['recebimento', 'Qual é a amostra da inspeção de recebimento?'],
  ['indicadores', 'Qual é a meta mensal de avarias?'],
  ['não conformidades', 'Em quantos dias registrar a causa de uma não conformidade?'],
];
