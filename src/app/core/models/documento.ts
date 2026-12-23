import type { DataHora, Id, Pessoa } from './comum';

export const STATUS_DOCUMENTO = ['Vigente', 'Substituido', 'Revogado'] as const;
export type StatusDocumento = (typeof STATUS_DOCUMENTO)[number];

export const STATUS_INDEXACAO = ['Pendente', 'Processando', 'Indexado', 'Erro'] as const;
export type StatusIndexacao = (typeof STATUS_INDEXACAO)[number];

export const TIPOS_DOCUMENTO = [
  'Norma',
  'Procedimento',
  'Manual',
  'Ata',
  'Planilha',
  'Outro',
] as const;
export type TipoDocumento = (typeof TIPOS_DOCUMENTO)[number];

export const MIME_PDF = 'application/pdf';
export const MIME_DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
export const TIPOS_ARQUIVO_ACEITOS: readonly string[] = [MIME_PDF, MIME_DOCX];
export const TAMANHO_MAXIMO_ARQUIVO = 20 * 1024 * 1024;

export interface Documento {
  id: Id;
  equipeId: Id;
  equipeNome: string;
  titulo: string;
  tipo: TipoDocumento;
  status: StatusDocumento;
  statusIndexacao: StatusIndexacao;
  erroIndexacao: string | null;
  substituiDocumentoId: Id | null;
  nomeArquivo: string;
  mimeType: string;
  tamanhoBytes: number;
  enviadoPor: Pessoa;
  criadoEm: DataHora;
}

export interface EnviarDocumento {
  arquivo: File;
  titulo: string;
  tipo: TipoDocumento;
}

/** `Substituido` fica de fora: só o envio de uma nova versão leva a ele. */
export type StatusDocumentoEditavel = Exclude<StatusDocumento, 'Substituido'>;

/** Link temporário para abrir o arquivo. */
export interface ArquivoDocumento {
  url: string;
}
