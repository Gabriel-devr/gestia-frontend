import type {
  AprovarDecisao,
  Id,
  ProporDecisao,
  RejeitarDecisao,
  StatusDecisao,
} from '@core/models';
import { agora } from '../banco/datas';
import type { LinhaDecisao } from '../banco/tabelas';
import { maisRecentes, verDecisao } from '../banco/visoes';
import type { Contexto } from '../servidor/contexto';
import { falha, naoEncontrado, obrigatorio, validar } from '../servidor/erros';
import { criado, rota, type Rota } from '../servidor/roteador';

function daRota(ctx: Contexto, equipeId: Id): LinhaDecisao {
  const decisao = ctx.banco.decisoes.find(
    (d) => d.id === ctx.param('id') && d.equipeId === equipeId,
  );
  if (!decisao) throw naoEncontrado('Esta decisão');
  return decisao;
}

/** Só diretor da equipe, nunca quem propôs, e só uma vez. */
function decisaoParaAvaliar(ctx: Contexto): LinhaDecisao {
  const decisao = daRota(ctx, ctx.exigirNaEquipe(['Diretor']).id);
  if (decisao.propostaPorId === ctx.usuario.id) {
    throw falha(403, 'Quem propôs a decisão não pode avaliá-la.', 'proponente_nao_avalia');
  }
  if (decisao.status !== 'AguardandoAprovacao') {
    throw falha(409, 'Esta decisão já foi avaliada.');
  }
  return decisao;
}

function avaliar(ctx: Contexto, decisao: LinhaDecisao, status: StatusDecisao, comentario?: string) {
  decisao.status = status;
  decisao.avaliadaPorId = ctx.usuario.id;
  decisao.avaliadaEm = agora();
  decisao.comentarioAvaliacao = comentario?.trim() || null;
  return verDecisao(ctx.banco, decisao);
}

export const rotasDecisoes: Rota[] = [
  rota('GET', '/equipes/:equipeId/decisoes', 'empresa', (ctx) => {
    const equipe = ctx.exigirLeitura();
    const status = ctx.filtro('status');
    const propostaPorId = ctx.filtro('propostaPorId');
    return ctx.banco.decisoes
      .filter((d) => d.equipeId === equipe.id)
      .filter((d) => !status || d.status === status)
      .filter((d) => !propostaPorId || d.propostaPorId === propostaPorId)
      .sort(maisRecentes)
      .map((d) => verDecisao(ctx.banco, d));
  }),

  rota('POST', '/equipes/:equipeId/decisoes', 'empresa', (ctx) => {
    const equipe = ctx.exigirNaEquipe(['Diretor', 'Colaborador']);
    const corpo = ctx.corpo<ProporDecisao>();
    const { trechoIds = [], consultaOrigemId } = corpo;
    validar({
      titulo: obrigatorio(corpo.titulo, 'Informe o título.'),
      contexto: obrigatorio(corpo.contexto, 'Descreva o contexto.'),
      justificativa: obrigatorio(corpo.justificativa, 'Explique a justificativa.'),
      trechoIds:
        !trechoIds.every((id) =>
          ctx.banco.trechos.some((t) => t.id === id && t.equipeId === equipe.id),
        ) && 'Uma das fontes não pertence a esta equipe.',
      consultaOrigemId:
        consultaOrigemId !== undefined &&
        !ctx.banco.consultas.some((c) => c.id === consultaOrigemId && c.equipeId === equipe.id) &&
        'A pergunta de origem não existe nesta equipe.',
    });

    const decisao: LinhaDecisao = {
      id: ctx.banco.novoId(),
      equipeId: equipe.id,
      titulo: corpo.titulo?.trim() ?? '',
      contexto: corpo.contexto?.trim() ?? '',
      alternativas: corpo.alternativas?.trim() ?? '',
      justificativa: corpo.justificativa?.trim() ?? '',
      status: 'AguardandoAprovacao',
      propostaPorId: ctx.usuario.id,
      avaliadaPorId: null,
      avaliadaEm: null,
      comentarioAvaliacao: null,
      consultaOrigemId: consultaOrigemId ?? null,
      trechoIds: [...new Set(trechoIds)],
      criadoEm: agora(),
    };
    ctx.banco.decisoes.push(decisao);
    return criado(verDecisao(ctx.banco, decisao));
  }),

  rota('GET', '/equipes/:equipeId/decisoes/:id', 'empresa', (ctx) =>
    verDecisao(ctx.banco, daRota(ctx, ctx.exigirLeitura().id)),
  ),

  rota('POST', '/equipes/:equipeId/decisoes/:id/aprovar', 'empresa', (ctx) => {
    const decisao = decisaoParaAvaliar(ctx);
    return avaliar(ctx, decisao, 'Aprovada', ctx.corpo<AprovarDecisao>().comentario);
  }),

  rota('POST', '/equipes/:equipeId/decisoes/:id/rejeitar', 'empresa', (ctx) => {
    const decisao = decisaoParaAvaliar(ctx);
    const { comentario } = ctx.corpo<RejeitarDecisao>();
    validar({ comentario: obrigatorio(comentario, 'Explique o motivo da rejeição.') });
    return avaliar(ctx, decisao, 'Rejeitada', comentario);
  }),
];
