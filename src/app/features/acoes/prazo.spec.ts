import type { StatusAcao } from '@core/models';
import { estaAtrasada, explicarPrazo, grupoDoPrazo } from './prazo';

describe('prazo das ações', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    // Terça-feira.
    vi.setSystemTime(new Date(2026, 11, 22, 10, 0));
  });
  afterEach(() => vi.useRealTimers());

  it('separa o que venceu, o que vence até domingo e o resto', () => {
    expect(grupoDoPrazo('2026-12-21')).toBe('atrasadas');
    expect(grupoDoPrazo('2026-12-22')).toBe('semana');
    expect(grupoDoPrazo('2026-12-27')).toBe('semana');
    expect(grupoDoPrazo('2026-12-28')).toBe('depois');
  });

  const explicar = (
    prazo: string,
    status: StatusAcao = 'Aberta',
    concluidaEm: string | null = null,
  ) => explicarPrazo({ prazo, status, concluidaEm });

  it('explica cada distância com as palavras de quem lê', () => {
    expect(explicar('2026-12-18')).toBe('Venceu há 4 dias');
    expect(explicar('2026-12-21')).toBe('Venceu ontem');
    expect(explicar('2026-12-22')).toBe('Hoje');
    expect(explicar('2026-12-23')).toBe('Amanhã');
    expect(explicar('2026-12-24')).toBe('Quinta-feira');
    expect(explicar('2027-01-08')).toBe('Em 17 dias');
  });

  it('para de cobrar o prazo do que já foi concluído', () => {
    const agora = new Date().toISOString();
    expect(explicar('2026-12-18', 'Concluida', agora)).toBe('Concluída hoje');
    expect(estaAtrasada({ prazo: '2026-12-18', status: 'Concluida' })).toBe(false);
    expect(estaAtrasada({ prazo: '2026-12-18', status: 'EmAndamento' })).toBe(true);
  });
});
