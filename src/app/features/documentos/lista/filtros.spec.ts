import type { Documento } from '@core/models';
import { explicarFiltros, filtrar, ordenarPorData } from './filtros';

const documento = (id: string, dados: Partial<Documento>) =>
  ({
    id,
    titulo: 'Manual do Fornecedor',
    tipo: 'Manual',
    status: 'Vigente',
    enviadoPor: { id: 'p', nome: 'Sílvia Prado' },
    criadoEm: '2026-03-10T12:00:00Z',
    ...dados,
  }) as Documento;

const lista = [
  documento('a', {}),
  documento('b', {
    titulo: 'Política de Compras',
    tipo: 'Norma',
    criadoEm: '2026-12-01T12:00:00Z',
  }),
  documento('c', { status: 'Revogado', criadoEm: '2025-01-05T12:00:00Z' }),
];
const semFiltro = { busca: '', vigencia: '', tipo: '' } as const;
const ids = (documentos: Documento[]) => documentos.map(({ id }) => id).join('');

describe('filtros de documentos', () => {
  it('busca no título e em quem enviou, sem ligar para acentos', () => {
    expect(ids(filtrar(lista, { ...semFiltro, busca: 'politica' }))).toBe('b');
    expect(ids(filtrar(lista, { ...semFiltro, busca: 'silvia' }))).toBe('abc');
  });

  it('junta os filtros', () => {
    expect(ids(filtrar(lista, { busca: 'manual', vigencia: 'Vigente', tipo: 'Manual' }))).toBe('a');
  });

  it('ordena pela data nos dois sentidos', () => {
    expect(ids(ordenarPorData(lista, 'desc'))).toBe('bac');
    expect(ids(ordenarPorData(lista, 'asc'))).toBe('cab');
  });

  it('diz o que está filtrado', () => {
    expect(explicarFiltros({ busca: ' ata ', vigencia: 'Revogado', tipo: 'Procedimento' })).toBe(
      'Você filtrou por “ata”, Revogado e Procedimento. Remova um filtro ou busque por outro título.',
    );
  });
});
