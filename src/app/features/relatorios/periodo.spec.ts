import { tituloDoRelatorio, tituloNaLista } from './periodo';

const periodo = (periodoInicio: string, periodoFim: string) => ({ periodoInicio, periodoFim });

describe('nome do período', () => {
  it('reconhece mês, mês em curso, trimestre e ano', () => {
    expect(tituloNaLista(periodo('2026-11-01', '2026-11-30'))).toBe('Novembro de 2026');
    expect(tituloDoRelatorio(periodo('2026-12-01', '2026-12-22'))).toBe(
      'Relatório de dezembro de 2026',
    );
    expect(tituloDoRelatorio(periodo('2026-07-01', '2026-09-30'))).toBe(
      'Relatório do 3º trimestre de 2026',
    );
    expect(tituloNaLista(periodo('2026-01-01', '2026-12-31'))).toBe('2026');
  });

  it('usa as datas no resto', () => {
    expect(tituloNaLista(periodo('2026-11-05', '2026-11-20'))).toBe('05/11/2026 a 20/11/2026');
    expect(tituloNaLista(periodo('2025-12-01', '2026-02-28'))).toBe('01/12/2025 a 28/02/2026');
  });
});
