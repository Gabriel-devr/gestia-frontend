import type { PainelEmpresa, PainelEquipe } from '@core/models';
import { dia, noMesAtual } from '../banco/datas';
import {
  consultasNoMes,
  maisAntigas,
  maisRecentes,
  verAcao,
  verDecisao,
  verDocumento,
} from '../banco/visoes';
import { rota, type Rota } from '../servidor/roteador';

export const rotasPaineis: Rota[] = [
  rota('GET', '/equipes/:equipeId/painel', 'empresa', (ctx): PainelEquipe => {
    const { banco } = ctx;
    const equipe = ctx.exigirNaEquipe(['Diretor']);
    const daEquipe = <T extends { equipeId: string }>(linhas: T[]) =>
      linhas.filter((l) => l.equipeId === equipe.id);
    const acoes = daEquipe(banco.acoes).sort((a, b) => a.prazo.localeCompare(b.prazo));

    const decisoesPendentes = daEquipe(banco.decisoes)
      .filter((d) => d.status === 'AguardandoAprovacao')
      .sort(maisAntigas)
      .map((d) => verDecisao(banco, d));
    const acoesAtrasadas = acoes
      .filter((a) => (a.status === 'Aberta' || a.status === 'EmAndamento') && a.prazo < dia())
      .map((a) => verAcao(banco, a));
    const acoesEmAndamento = acoes
      .filter((a) => a.status === 'EmAndamento')
      .map((a) => verAcao(banco, a));
    const documentosComErro = daEquipe(banco.documentos)
      .map((d) => verDocumento(banco, d))
      .filter((d) => d.statusIndexacao === 'Erro');

    return {
      equipeId: equipe.id,
      equipeNome: equipe.nome,
      totais: {
        decisoesPendentes: decisoesPendentes.length,
        acoesAtrasadas: acoesAtrasadas.length,
        acoesEmAndamento: acoesEmAndamento.length,
        documentosComErro: documentosComErro.length,
      },
      decisoesPendentes,
      acoesAtrasadas,
      acoesEmAndamento,
      documentosComErro,
    };
  }),

  rota('GET', '/empresa/painel', 'empresa', (ctx): PainelEmpresa => {
    ctx.exigirAdmin();
    const { banco } = ctx;
    const equipes = new Set(
      banco.equipes.filter((e) => e.organizacaoId === ctx.organizacaoId).map((e) => e.id),
    );
    const daEmpresa = <T extends { equipeId: string }>(linhas: T[]) =>
      linhas.filter((l) => equipes.has(l.equipeId));
    const documentos = daEmpresa(banco.documentos);

    return {
      totais: {
        usuarios: banco.usuarios.filter((u) => u.organizacaoId === ctx.organizacaoId).length,
        equipes: equipes.size,
        documentos: documentos.length,
        documentosNoMes: documentos.filter((d) => noMesAtual(d.criadoEm)).length,
        consultasNoMes: consultasNoMes(banco, ctx.organizacaoId),
        decisoesNoMes: daEmpresa(banco.decisoes).filter((d) => noMesAtual(d.criadoEm)).length,
      },
      documentosComErro: documentos
        .sort(maisRecentes)
        .map((d) => verDocumento(banco, d))
        .filter((d) => d.statusIndexacao === 'Erro'),
    };
  }),
];
