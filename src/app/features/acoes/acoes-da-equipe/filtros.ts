import { type Acao, type Id, STATUS_ACAO, type StatusAcao } from '@core/models';
import { estaEmAberto, type GrupoDePrazo, grupoDoPrazo } from '@shared/acoes/prazo';

export interface FiltrosDeAcoes {
  responsavelId?: Id | undefined;
  status?: StatusAcao | undefined;
  prazo?: GrupoDePrazo | undefined;
}

export const PRAZOS: readonly { valor: GrupoDePrazo; rotulo: string }[] = [
  { valor: 'atrasadas', rotulo: 'Atrasadas' },
  { valor: 'semana', rotulo: 'Vencem esta semana' },
  { valor: 'depois', rotulo: 'Vencem depois' },
];

/** Os filtros vêm do endereço, onde qualquer texto pode aparecer. */
export const lerStatus = (texto?: string) => STATUS_ACAO.find((status) => status === texto);
export const lerPrazo = (texto?: string) => PRAZOS.find(({ valor }) => valor === texto)?.valor;

export function filtrar(
  acoes: readonly Acao[],
  { responsavelId, status, prazo }: FiltrosDeAcoes,
): Acao[] {
  return acoes.filter(
    (acao) =>
      (!responsavelId || acao.responsavel.id === responsavelId) &&
      (!status || acao.status === status) &&
      // Prazo só interessa no que ainda está por fazer.
      (!prazo || (estaEmAberto(acao) && grupoDoPrazo(acao.prazo) === prazo)),
  );
}

/** O que está em aberto vem antes, do prazo mais antigo ao mais distante. */
export function ordenar(acoes: readonly Acao[]): Acao[] {
  return [...acoes].sort(
    (a, b) =>
      Number(estaEmAberto(b)) - Number(estaEmAberto(a)) ||
      (estaEmAberto(a) ? a.prazo.localeCompare(b.prazo) : b.prazo.localeCompare(a.prazo)),
  );
}

const STATUS: Record<StatusAcao, [string, string]> = {
  Aberta: ['aberta', 'abertas'],
  EmAndamento: ['em andamento', 'em andamento'],
  Concluida: ['concluída', 'concluídas'],
  Cancelada: ['cancelada', 'canceladas'],
};
const PRAZO: Record<GrupoDePrazo, [string, string]> = {
  atrasadas: ['atrasada', 'atrasadas'],
  semana: ['que vence esta semana', 'que vencem esta semana'],
  depois: ['que vence depois desta semana', 'que vencem depois desta semana'],
};

/** "4 ações em andamento", "1 ação atrasada de Camila Duarte" */
export function descrever(total: number, filtros: FiltrosDeAcoes, responsavel?: string): string {
  const forma = total === 1 ? 0 : 1;
  return [
    total === 0 ? 'Nenhuma ação' : total === 1 ? '1 ação' : `${total} ações`,
    filtros.status && STATUS[filtros.status][total === 0 ? 0 : forma],
    filtros.status && filtros.prazo && filtros.prazo === 'atrasadas' && 'e',
    filtros.prazo && PRAZO[filtros.prazo][total === 0 ? 0 : forma],
    responsavel && `de ${responsavel}`,
  ]
    .filter(Boolean)
    .join(' ');
}
