import type { Id, Perguntar } from '@core/models';
import type { BancoMock } from '../banco/banco';
import { agora } from '../banco/datas';
import { responder } from '../banco/resposta';
import type { LinhaConsulta } from '../banco/tabelas';
import { maisRecentes, statusIndexacao, verConsulta, verTrechos } from '../banco/visoes';
import type { Contexto } from '../servidor/contexto';
import { naoEncontrado, obrigatorio, validar } from '../servidor/erros';
import { criado, rota, type Rota } from '../servidor/roteador';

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

const valeParaResposta = (banco: BancoMock, trechoId: Id) => {
  const documentoId = banco.trechos.find((t) => t.id === trechoId)?.documentoId;
  const documento = banco.documentos.find((d) => d.id === documentoId);
  return documento?.status === 'Vigente' && statusIndexacao(documento) === 'Indexado';
};

const mesmaPergunta = (a: string, b: string) =>
  a.trim().localeCompare(b.trim(), 'pt-BR', { sensitivity: 'base', ignorePunctuation: true }) === 0;

/**
 * Troca a busca vetorial por palavras em comum. Só olha documentos vigentes e indexados da
 * equipe e devolve vazio quando a semelhança é fraca, para o "não encontrei" aparecer.
 */
function buscarTrechos(banco: BancoMock, equipeId: Id, pergunta: string): Id[] {
  const conhecida = banco.perguntas.find(
    (p) => p.equipeId === equipeId && mesmaPergunta(p.pergunta, pergunta),
  );
  if (conhecida) return conhecida.trechoIds.filter((id) => valeParaResposta(banco, id));

  const procurados = radicais(pergunta);
  if (!procurados.size) return [];

  const pontuados = banco.trechos
    .filter((t) => t.equipeId === equipeId)
    .filter((t) => valeParaResposta(banco, t.id))
    .map((trecho) => {
      const titulo = banco.documentos.find((d) => d.id === trecho.documentoId)?.titulo ?? '';
      const presentes = radicais(`${titulo} ${trecho.conteudo} ${trecho.afirmacao}`);
      const pontos = [...procurados].filter((r) => presentes.has(r)).length;
      return { trecho, pontos };
    })
    .sort((a, b) => b.pontos - a.pontos);

  const melhor = pontuados[0]?.pontos ?? 0;
  if (melhor < Math.min(2, procurados.size) || melhor / procurados.size < 0.5) return [];
  return pontuados
    .filter(({ pontos }) => pontos === melhor)
    .slice(0, 3)
    .map(({ trecho }) => trecho.id);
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

    const trechoIds = buscarTrechos(ctx.banco, equipe.id, pergunta);
    const consulta: LinhaConsulta = {
      id: ctx.banco.novoId(),
      usuarioId: ctx.usuario.id,
      equipeId: equipe.id,
      pergunta: pergunta.trim(),
      resposta: responder(trechoIds, ctx.banco.trechos),
      trechoIds,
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
    return ctx.banco.perguntas
      .filter((p) => p.equipeId === equipe.id && p.sugerida)
      .filter((p) => p.trechoIds.every((id) => valeParaResposta(ctx.banco, id)))
      .map((p) => p.pergunta);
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
