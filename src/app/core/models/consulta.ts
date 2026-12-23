import type { DataHora, Id, Pessoa } from './comum';
import type { StatusDocumento, TipoDocumento } from './documento';

/** Trecho de um documento usado como evidência, com o que o card de fonte mostra. */
export interface TrechoFonte {
  trechoId: Id;
  documentoId: Id;
  documentoTitulo: string;
  tipo: TipoDocumento;
  /** Situação atual do documento, que pode ter mudado depois da resposta. */
  vigencia: StatusDocumento;
  /** Versão que tomou o lugar deste documento. */
  substituidoPor: { titulo: string; em: DataHora } | null;
  enviadoPor: Pessoa;
  enviadoEm: DataHora;
  pagina: number;
  totalPaginas: number;
  /** Onde o trecho está na página, como "seção 4.3". */
  secao: string | null;
  trecho: string;
  /** Parágrafos vizinhos, para ler o trecho no contexto. O primeiro de `antes` é o título. */
  antes: string[];
  depois: string[];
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
