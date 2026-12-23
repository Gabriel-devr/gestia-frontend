import type { DataHora, Id, Pessoa } from './comum';
import type { TrechoFonte } from './consulta';

export const STATUS_DECISAO = [
  'Rascunho',
  'AguardandoAprovacao',
  'Aprovada',
  'Rejeitada',
  'EmRevisao',
] as const;
export type StatusDecisao = (typeof STATUS_DECISAO)[number];

export interface Decisao {
  id: Id;
  equipeId: Id;
  equipeNome: string;
  titulo: string;
  contexto: string;
  alternativas: string;
  justificativa: string;
  status: StatusDecisao;
  propostaPor: Pessoa;
  avaliadaPor: Pessoa | null;
  avaliadaEm: DataHora | null;
  comentarioAvaliacao: string | null;
  consultaOrigemId: Id | null;
  fontes: TrechoFonte[];
  criadoEm: DataHora;
}

export interface ProporDecisao {
  titulo: string;
  contexto: string;
  alternativas: string;
  justificativa: string;
  trechoIds: Id[];
  consultaOrigemId?: Id;
}

export interface FiltroDecisoes {
  status?: StatusDecisao;
  propostaPorId?: Id;
}

export interface AprovarDecisao {
  comentario?: string;
}

export interface RejeitarDecisao {
  comentario: string;
}
