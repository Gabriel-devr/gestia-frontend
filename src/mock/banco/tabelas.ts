import type {
  DataHora,
  DataSemHora,
  Id,
  Organizacao,
  PapelEquipe,
  PapelSistema,
  StatusAcao,
  StatusDecisao,
  StatusDocumento,
  TipoDocumento,
  TipoRelatorio,
} from '@core/models';

/** Linhas como no banco: só ids. Os nomes entram na montagem das respostas, em `visoes.ts`. */

export interface LinhaOrganizacao extends Organizacao {
  /** Uso fictício das empresas que só aparecem na tela do SuperAdmin. */
  usoInicial: { usuarios: number; documentos: number; consultasNoMes: number };
}

export interface LinhaUsuario {
  id: Id;
  organizacaoId: Id | null;
  nome: string;
  email: string;
  senha: string;
  papelSistema: PapelSistema;
  ativo: boolean;
  criadoEm: DataHora;
}

export interface LinhaEquipe {
  id: Id;
  organizacaoId: Id;
  nome: string;
  descricao: string;
  ativa: boolean;
}

export interface LinhaVinculo {
  equipeId: Id;
  usuarioId: Id;
  papel: PapelEquipe;
  entrouEm: DataHora;
  saiuEm: DataHora | null;
}

export interface LinhaDocumento {
  id: Id;
  equipeId: Id;
  titulo: string;
  tipo: TipoDocumento;
  status: StatusDocumento;
  /** Momento em que entrou na fila. O status de indexação é calculado a partir dele. */
  naFilaDesde: number;
  /** Preenchido quando a indexação deste documento termina em falha. */
  erroIndexacao: string | null;
  substituiDocumentoId: Id | null;
  nomeArquivo: string;
  mimeType: string;
  tamanhoBytes: number;
  enviadoPorId: Id;
  criadoEm: DataHora;
  arquivo?: File;
}

export interface LinhaTrecho {
  id: Id;
  documentoId: Id;
  equipeId: Id;
  pagina: number;
  conteudo: string;
  /** Frase que o assistente simulado escreve quando usa este trecho. */
  afirmacao: string;
}

export interface LinhaConsulta {
  id: Id;
  usuarioId: Id;
  equipeId: Id;
  pergunta: string;
  resposta: string;
  trechoIds: Id[];
  criadoEm: DataHora;
}

export interface LinhaDecisao {
  id: Id;
  equipeId: Id;
  titulo: string;
  contexto: string;
  alternativas: string;
  justificativa: string;
  status: StatusDecisao;
  propostaPorId: Id;
  avaliadaPorId: Id | null;
  avaliadaEm: DataHora | null;
  comentarioAvaliacao: string | null;
  consultaOrigemId: Id | null;
  trechoIds: Id[];
  criadoEm: DataHora;
}

export interface LinhaAcao {
  id: Id;
  equipeId: Id;
  decisaoId: Id | null;
  titulo: string;
  descricao: string;
  responsavelId: Id;
  criadaPorId: Id;
  prazo: DataSemHora;
  status: StatusAcao;
  concluidaEm: DataHora | null;
  criadoEm: DataHora;
}

export interface LinhaRelatorio {
  id: Id;
  equipeId: Id;
  tipo: TipoRelatorio;
  periodoInicio: DataSemHora;
  periodoFim: DataSemHora;
  conteudoMarkdown: string;
  trechoIds: Id[];
  geradoPorId: Id;
  criadoEm: DataHora;
}

export interface Tabelas {
  organizacoes: LinhaOrganizacao[];
  usuarios: LinhaUsuario[];
  equipes: LinhaEquipe[];
  vinculos: LinhaVinculo[];
  documentos: LinhaDocumento[];
  trechos: LinhaTrecho[];
  consultas: LinhaConsulta[];
  decisoes: LinhaDecisao[];
  acoes: LinhaAcao[];
  relatorios: LinhaRelatorio[];
}
