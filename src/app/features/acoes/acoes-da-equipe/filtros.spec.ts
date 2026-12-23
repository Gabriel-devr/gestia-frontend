import type { Acao } from '@core/models';
import { descrever, filtrar, lerPrazo, lerStatus, ordenar } from './filtros';

const acao = (id: string, prazo: string, resto: Partial<Acao> = {}) =>
  ({ id, prazo, status: 'Aberta', responsavel: { id: 'u1', nome: 'Ana' }, ...resto }) as Acao;
const ids = (acoes: Acao[]) => acoes.map(({ id }) => id);

describe('filtros das ações', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 22, 10, 0));
  });
  afterEach(() => vi.useRealTimers());

  const acoes = [
    acao('concluida', '2026-12-15', { status: 'Concluida' }),
    acao('longe', '2027-01-15', { status: 'EmAndamento' }),
    acao('atrasada', '2026-12-17'),
    acao('amanha', '2026-12-23', { responsavel: { id: 'u2', nome: 'Bia' } }),
  ];

  it('põe as atrasadas primeiro e as encerradas no fim', () => {
    expect(ids(ordenar(acoes))).toEqual(['atrasada', 'amanha', 'longe', 'concluida']);
  });

  it('junta os filtros e não chama de atrasado o que já foi concluído', () => {
    expect(ids(filtrar(acoes, { prazo: 'atrasadas' }))).toEqual(['atrasada']);
    expect(ids(filtrar(acoes, { prazo: 'semana', responsavelId: 'u2' }))).toEqual(['amanha']);
    expect(ids(filtrar(acoes, { status: 'EmAndamento', responsavelId: 'u2' }))).toEqual([]);
  });

  it('ignora o que não reconhece no endereço', () => {
    expect(lerStatus('qualquer')).toBeUndefined();
    expect(lerStatus('EmAndamento')).toBe('EmAndamento');
    expect(lerPrazo('ontem')).toBeUndefined();
  });

  it('descreve o resultado numa frase', () => {
    expect(descrever(4, { status: 'EmAndamento' })).toBe('4 ações em andamento');
    expect(descrever(1, { prazo: 'atrasadas', responsavelId: 'u1' }, 'Ana')).toBe(
      '1 ação atrasada de Ana',
    );
    expect(descrever(0, { status: 'Concluida' })).toBe('Nenhuma ação concluída');
    expect(descrever(2, { status: 'Aberta', prazo: 'atrasadas' })).toBe(
      '2 ações abertas e atrasadas',
    );
  });
});
