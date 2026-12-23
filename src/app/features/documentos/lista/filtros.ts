import type { Documento, StatusDocumento, TipoDocumento } from '@core/models';
import { rotuloDoStatus } from '@shared/ui/chip/chip-status';
import type { Ordem } from '@shared/ui/tabela/tabela';
import { encontra } from '@shared/util/texto';

/** Texto vazio quer dizer "sem filtro". */
export interface FiltrosDeDocumentos {
  busca: string;
  vigencia: StatusDocumento | '';
  tipo: TipoDocumento | '';
}

export function filtrar(
  documentos: readonly Documento[],
  { busca, vigencia, tipo }: FiltrosDeDocumentos,
): Documento[] {
  return documentos.filter(
    (documento) =>
      (!vigencia || documento.status === vigencia) &&
      (!tipo || documento.tipo === tipo) &&
      encontra(busca, documento.titulo, documento.enviadoPor.nome),
  );
}

export function ordenarPorData(
  documentos: readonly Documento[],
  direcao: Ordem['direcao'] = 'desc',
): Documento[] {
  const sinal = direcao === 'asc' ? 1 : -1;
  return [...documentos].sort((a, b) => sinal * (Date.parse(a.criadoEm) - Date.parse(b.criadoEm)));
}

const lista = new Intl.ListFormat('pt-BR', { type: 'conjunction' });

/** "Você filtrou por Revogado e Procedimento. Remova um filtro ou busque por outro título." */
export function explicarFiltros({ busca, vigencia, tipo }: FiltrosDeDocumentos): string {
  const partes = [
    ...(busca.trim() ? [`“${busca.trim()}”`] : []),
    ...(vigencia ? [rotuloDoStatus(vigencia)] : []),
    ...(tipo ? [tipo] : []),
  ];
  return `Você filtrou por ${lista.format(partes)}. Remova um filtro ou busque por outro título.`;
}
