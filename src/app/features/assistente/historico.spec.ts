import type { Consulta } from '@core/models';
import { agruparPorPeriodo, resumoDaConsulta, textoParaCopiar } from './historico';

const consulta = (dia: number, dados: Partial<Consulta> = {}) =>
  ({
    pergunta: 'Quem aprova?',
    resposta: 'O gestor. [1]',
    encontrouEvidencia: true,
    citacoes: [{ ordem: 1, documentoTitulo: 'Política de Compras', pagina: 4 }],
    criadoEm: new Date(2026, 11, dia, 14, 20).toISOString(),
    ...dados,
  }) as Consulta;

describe('histórico do assistente', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    // Quinta-feira.
    vi.setSystemTime(new Date(2026, 11, 24, 18, 0));
  });
  afterEach(() => vi.useRealTimers());

  it('agrupa por período, com a semana começando na segunda', () => {
    const grupos = agruparPorPeriodo([24, 23, 21, 20, 14, 13].map((dia) => consulta(dia)));
    expect(grupos.map((g) => [g.titulo, g.consultas.length])).toEqual([
      ['Hoje', 1],
      ['Ontem', 1],
      ['Esta semana', 1],
      ['Semana passada', 2],
      ['Mais antigas', 1],
    ]);
  });

  it('resume com o horário ou a data e o que foi encontrado', () => {
    expect(resumoDaConsulta(consulta(24))).toBe('14:20 · 1 fonte');
    expect(resumoDaConsulta(consulta(14))).toBe('14/12/2026 · 1 fonte');
    const semResposta = consulta(24, { encontrouEvidencia: false, citacoes: [] });
    expect(resumoDaConsulta(semResposta)).toBe('14:20 · Não encontrei');
  });

  it('copia a resposta com as fontes que os números indicam', () => {
    expect(textoParaCopiar(consulta(24))).toBe(
      'Quem aprova?\n\nO gestor. [1]\n\nFontes:\n[1] Política de Compras, p. 4',
    );
  });
});
