import type { DataHora, DataSemHora, Id, Pessoa } from './comum';

export const STATUS_ACAO = ['Aberta', 'EmAndamento', 'Concluida', 'Cancelada'] as const;
export type StatusAcao = (typeof STATUS_ACAO)[number];

export interface Acao {
  id: Id;
  equipeId: Id;
  equipeNome: string;
  titulo: string;
  descricao: string;
  /** Nula nas ações avulsas. */
  decisao: { id: Id; titulo: string } | null;
  responsavel: Pessoa;
  criadaPor: Pessoa;
  prazo: DataSemHora;
  status: StatusAcao;
  concluidaEm: DataHora | null;
  criadoEm: DataHora;
}

export interface CriarAcao {
  titulo: string;
  descricao: string;
  responsavelId: Id;
  prazo: DataSemHora;
  decisaoId?: Id;
}

export interface FiltroAcoes {
  status?: StatusAcao;
  responsavelId?: Id;
}
