import {
  avisoDaFonte,
  localizacaoDaFonte,
  numerarFontes,
  segmentarResposta,
  type Fonte,
} from './fonte';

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

describe('dados do documento na fonte', () => {
  const fonte: Fonte = {
    ordem: 1,
    trechoId: 't',
    documentoId: 'd',
    documentoTitulo: 'Política',
    tipo: 'Norma',
    vigencia: 'Vigente',
    substituidoPor: null,
    enviadoPor: { id: 'u', nome: 'Beatriz' },
    enviadoEm: '2026-03-10T12:00:00Z',
    pagina: 4,
    totalPaginas: 18,
    secao: 'seção 4.3',
    trecho: 'Texto',
    antes: [],
    depois: [],
  };

  it('localiza o trecho, com ou sem seção', () => {
    expect(localizacaoDaFonte(fonte)).toBe('Página 4 · Norma · seção 4.3');
    expect(localizacaoDaFonte({ ...fonte, secao: null }, true)).toBe('Página 4 de 18 · Norma');
  });

  it('avisa quando o documento não vale mais e diz qual o substituiu', () => {
    expect(avisoDaFonte(fonte)).toBeNull();
    expect(avisoDaFonte({ ...fonte, vigencia: 'Revogado' })).toContain('revogado');
    const substituidoPor = { titulo: 'Política nova', em: '2026-05-02T12:00:00Z' };
    expect(avisoDaFonte({ ...fonte, vigencia: 'Substituido', substituidoPor })).toBe(
      'Substituído por Política nova em 02/05/2026. Confira a versão vigente.',
    );
  });

  it('numera as fontes na ordem em que chegam', () => {
    expect(numerarFontes([fonte, fonte]).map((f) => f.ordem)).toEqual([1, 2]);
  });
});
