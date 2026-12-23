import { type CriarAcao, STATUS_ACAO, type StatusAcao } from '@core/models';
import { agora, dataValida, dia } from '../banco/datas';
import type { LinhaAcao } from '../banco/tabelas';
import { verAcao } from '../banco/visoes';
import { falha, naoEncontrado, obrigatorio, semPermissao, validar } from '../servidor/erros';
import { criado, rota, type Rota } from '../servidor/roteador';

const porPrazo = (a: LinhaAcao, b: LinhaAcao) => a.prazo.localeCompare(b.prazo);

export const rotasAcoes: Rota[] = [
  rota('GET', '/acoes/minhas', 'empresa', ({ banco, usuario }) =>
    banco.acoes
      .filter((a) => a.responsavelId === usuario.id && banco.vinculo(a.equipeId, usuario.id))
      .sort(porPrazo)
      .map((a) => verAcao(banco, a)),
  ),

  rota('GET', '/equipes/:equipeId/acoes', 'empresa', (ctx) => {
    const equipe = ctx.exigirLeitura();
    const status = ctx.filtro('status');
    const responsavelId = ctx.filtro('responsavelId');
    return ctx.banco.acoes
      .filter((a) => a.equipeId === equipe.id)
      .filter((a) => !status || a.status === status)
      .filter((a) => !responsavelId || a.responsavelId === responsavelId)
      .sort(porPrazo)
      .map((a) => verAcao(ctx.banco, a));
  }),

  rota('POST', '/equipes/:equipeId/acoes', 'empresa', (ctx) => {
    const equipe = ctx.exigirNaEquipe(['Diretor']);
    const { titulo, descricao, responsavelId, prazo, decisaoId } = ctx.corpo<CriarAcao>();
    const responsavel = ctx.banco.usuarios.find((u) => u.id === responsavelId && u.ativo);
    const decisao = ctx.banco.decisoes.find((d) => d.id === decisaoId && d.equipeId === equipe.id);
    validar({
      titulo: obrigatorio(titulo, 'Informe o título.'),
      responsavelId:
        !(responsavel && ctx.banco.vinculo(equipe.id, responsavel.id)) &&
        'Escolha alguém da equipe.',
      prazo:
        (!dataValida(prazo) && 'Informe o prazo.') ||
        (dataValida(prazo) && prazo < dia() && 'O prazo não pode estar no passado.'),
      decisaoId:
        decisaoId !== undefined &&
        decisao?.status !== 'Aprovada' &&
        'Só uma decisão aprovada desta equipe pode gerar ações.',
    });
    if (!responsavel || !prazo) throw falha(400, 'Dados inválidos.');

    const acao: LinhaAcao = {
      id: ctx.banco.novoId(),
      equipeId: equipe.id,
      decisaoId: decisao?.id ?? null,
      titulo: titulo?.trim() ?? '',
      descricao: descricao?.trim() ?? '',
      responsavelId: responsavel.id,
      criadaPorId: ctx.usuario.id,
      prazo,
      status: 'Aberta',
      concluidaEm: null,
      criadoEm: agora(),
    };
    ctx.banco.acoes.push(acao);
    return criado(verAcao(ctx.banco, acao));
  }),

  rota('PATCH', '/equipes/:equipeId/acoes/:id/status', 'empresa', (ctx) => {
    const equipe = ctx.exigirNaEquipe(['Diretor', 'Colaborador']);
    const acao = ctx.banco.acoes.find((a) => a.id === ctx.param('id') && a.equipeId === equipe.id);
    if (!acao) throw naoEncontrado('Esta ação');
    if (!ctx.dirige(equipe.id) && acao.responsavelId !== ctx.usuario.id) {
      throw semPermissao('Você só atualiza as ações atribuídas a você.');
    }
    const { status } = ctx.corpo<{ status: StatusAcao }>();
    validar({ status: !STATUS_ACAO.some((s) => s === status) && 'Status inválido.' });
    if (status && status !== acao.status) {
      acao.status = status;
      acao.concluidaEm = status === 'Concluida' ? agora() : null;
    }
    return verAcao(ctx.banco, acao);
  }),
];
