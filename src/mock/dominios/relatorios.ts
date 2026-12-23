import type { GerarRelatorio } from '@core/models';
import { agora, dataValida, dia } from '../banco/datas';
import { redigirRelatorio } from '../banco/relatorio-periodo';
import type { LinhaRelatorio } from '../banco/tabelas';
import { maisRecentes, verRelatorio, verRelatorioResumo } from '../banco/visoes';
import { falha, naoEncontrado, validar } from '../servidor/erros';
import { criado, rota, type Rota } from '../servidor/roteador';

export const rotasRelatorios: Rota[] = [
  rota('GET', '/equipes/:equipeId/relatorios', 'empresa', (ctx) => {
    const equipe = ctx.exigirGestao();
    return ctx.banco.relatorios
      .filter((r) => r.equipeId === equipe.id)
      .sort(maisRecentes)
      .map((r) => verRelatorioResumo(ctx.banco, r));
  }),

  rota('POST', '/equipes/:equipeId/relatorios', 'empresa', (ctx) => {
    const equipe = ctx.exigirNaEquipe(['Diretor']);
    const { periodoInicio, periodoFim } = ctx.corpo<GerarRelatorio>();
    validar({
      periodoInicio: !dataValida(periodoInicio) && 'Informe o início do período.',
      periodoFim:
        (!dataValida(periodoFim) && 'Informe o fim do período.') ||
        (dataValida(periodoFim) &&
          periodoFim > dia() &&
          'O período não pode terminar no futuro.') ||
        (dataValida(periodoInicio) &&
          dataValida(periodoFim) &&
          periodoFim < periodoInicio &&
          'O fim deve ser depois do início.'),
    });
    if (!periodoInicio || !periodoFim) throw falha(400, 'Dados inválidos.');

    const periodo = { periodoInicio, periodoFim };
    const relatorio: LinhaRelatorio = {
      id: ctx.banco.novoId(),
      equipeId: equipe.id,
      tipo: 'Periodo',
      ...periodo,
      ...redigirRelatorio(ctx.banco, equipe.id, periodo),
      geradoPorId: ctx.usuario.id,
      criadoEm: agora(),
    };
    ctx.banco.relatorios.push(relatorio);
    return criado(verRelatorio(ctx.banco, relatorio));
  }),

  rota('GET', '/equipes/:equipeId/relatorios/:id', 'empresa', (ctx) => {
    const equipe = ctx.exigirGestao();
    const relatorio = ctx.banco.relatorios.find(
      (r) => r.id === ctx.param('id') && r.equipeId === equipe.id,
    );
    if (!relatorio) throw naoEncontrado('Este relatório');
    return verRelatorio(ctx.banco, relatorio);
  }),
];
