import { localizacaoDaFonte, segmentarResposta, type Fonte } from './fonte';

describe('segmentarResposta', () => {
  it('troca os números das fontes por marcadores', () => {
    expect(segmentarResposta('Até R$ 50 mil. [1] Acima, Jurídico. [2]', [1, 2])).toEqual([
      { tipo: 'texto', texto: 'Até R$ 50 mil.' },
      { tipo: 'citacao', ordem: 1 },
      { tipo: 'texto', texto: ' Acima, Jurídico.' },
      { tipo: 'citacao', ordem: 2 },
    ]);
  });

  it('aceita fontes seguidas', () => {
    expect(segmentarResposta('Prazo de 5 dias [1][2].', [1, 2]).map((s) => s.tipo)).toEqual([
      'texto',
      'citacao',
      'citacao',
      'texto',
    ]);
  });

  it('deixa como texto o número sem fonte, em vez de um marcador que não abre', () => {
    expect(segmentarResposta('Ver anexo [7] e ata.', [1])).toEqual([
      { tipo: 'texto', texto: 'Ver anexo [7] e ata.' },
    ]);
  });
});

describe('localizacaoDaFonte', () => {
  const fonte: Fonte = {
    ordem: 1,
    trechoId: 't',
    documentoId: 'd',
    documentoTitulo: 'Política',
    pagina: 4,
    trecho: 'Texto',
  };

  it('mostra só o que se sabe da fonte', () => {
    expect(localizacaoDaFonte(fonte, true)).toBe('Página 4');
    expect(
      localizacaoDaFonte({ ...fonte, totalPaginas: 18, tipo: 'Norma', secao: 'seção 4.3' }, true),
    ).toBe('Página 4 de 18 · Norma · seção 4.3');
  });
});
