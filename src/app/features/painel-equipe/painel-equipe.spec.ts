import type { Acao, PainelEquipe } from '@core/models';
import { resumir, trocarAcao } from './painel-equipe';

const acao = (id: string, status: Acao['status']) => ({ id, status, prazo: '2020-01-01' }) as Acao;
const painel = (decisoesPendentes: number, acoesAtrasadas: number) =>
  ({
    equipeNome: 'Jurídico',
    totais: { decisoesPendentes, acoesAtrasadas, acoesEmAndamento: 0, documentosComErro: 0 },
    acoesAtrasadas: [acao('a', 'Aberta'), acao('b', 'Aberta')],
    acoesEmAndamento: [],
  }) as unknown as PainelEquipe;

describe('painel da equipe', () => {
  it('resume o que espera pela direção', () => {
    expect(resumir(painel(3, 2))).toBe(
      'Jurídico tem 3 decisões aguardando aprovação e 2 ações atrasadas.',
    );
    expect(resumir(painel(1, 0))).toBe('Jurídico tem 1 decisão aguardando aprovação.');
    expect(resumir(painel(0, 0))).toBe('Jurídico não tem decisão aguardando nem ação atrasada.');
  });

  it('ao mudar o status, acerta os contadores e mantém a linha', () => {
    const andamento = trocarAcao(painel(0, 2), acao('a', 'EmAndamento'));
    expect(andamento.totais).toMatchObject({ acoesAtrasadas: 2, acoesEmAndamento: 1 });

    const concluida = trocarAcao(andamento, acao('a', 'Concluida'));
    expect(concluida.totais).toMatchObject({ acoesAtrasadas: 1, acoesEmAndamento: 0 });
    expect(concluida.acoesAtrasadas).toHaveLength(2);
  });
});
