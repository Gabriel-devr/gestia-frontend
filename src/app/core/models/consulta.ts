import type { DataHora, Id, Pessoa } from './comum';

/** Trecho de um documento usado como evidência. */
export interface TrechoFonte {
  trechoId: Id;
  documentoId: Id;
  documentoTitulo: string;
  pagina: number;
  trecho: string;
}

export interface Citacao extends TrechoFonte {
  /** Número que aparece no texto da resposta: `[1]`, `[2]`... */
  ordem: number;
}

export interface Consulta {
  id: Id;
  equipeId: Id;
  equipeNome: string;
  usuario: Pessoa;
  pergunta: string;
  resposta: string;
  /** Falso quando nada nos documentos sustenta uma resposta; `citacoes` vem vazia. */
  encontrouEvidencia: boolean;
  citacoes: Citacao[];
  criadoEm: DataHora;
}

export interface Perguntar {
  pergunta: string;
}
