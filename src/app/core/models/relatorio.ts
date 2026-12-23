import type { DataHora, DataSemHora, Id, Pessoa } from './comum';
import type { TrechoFonte } from './consulta';

/** O MVP só gera o resumo do período; o relatório por tema é da fase 2. */
export const TIPOS_RELATORIO = ['Periodo'] as const;
export type TipoRelatorio = (typeof TIPOS_RELATORIO)[number];

export interface RelatorioResumo {
  id: Id;
  equipeId: Id;
  equipeNome: string;
  tipo: TipoRelatorio;
  periodoInicio: DataSemHora;
  periodoFim: DataSemHora;
  geradoPor: Pessoa;
  criadoEm: DataHora;
}

export interface Relatorio extends RelatorioResumo {
  conteudoMarkdown: string;
  fontes: TrechoFonte[];
}

export interface GerarRelatorio {
  periodoInicio: DataSemHora;
  periodoFim: DataSemHora;
}
