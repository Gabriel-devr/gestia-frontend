import { diasAte, diaDaSemana, haQuantosDias, quando } from './tempo';

describe('tempo', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 22, 15, 0));
  });
  afterEach(() => vi.useRealTimers());

  const em = (dia: number, hora: number, minuto: number) =>
    new Date(2026, 11, dia, hora, minuto).toISOString();

  it('diz o horário só do que é de hoje ou de ontem', () => {
    expect(quando(em(22, 14, 20))).toBe('hoje, às 14:20');
    expect(quando(em(21, 23, 59))).toBe('ontem, às 23:59');
    expect(quando(em(14, 10, 0))).toBe('em 14/12/2026');
  });

  it('conta há quantos dias foi, pelo calendário', () => {
    expect(haQuantosDias(em(22, 8, 0))).toBe('hoje');
    expect(haQuantosDias(em(21, 23, 59))).toBe('ontem');
    expect(haQuantosDias(em(17, 9, 0))).toBe('há 5 dias');
  });

  it('conta os dias pelo calendário, atravessando o ano', () => {
    expect(diasAte('2026-12-18')).toBe(-4);
    expect(diasAte('2026-12-22')).toBe(0);
    expect(diasAte('2027-01-08')).toBe(17);
  });

  it('começa a semana na segunda', () => {
    expect(diaDaSemana('2026-12-21')).toBe(0);
    expect(diaDaSemana('2026-12-27')).toBe(6);
  });
});
