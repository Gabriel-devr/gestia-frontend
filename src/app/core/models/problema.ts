/** Corpo de erro da API (`ProblemDetails` do ASP.NET Core). */
export interface ProblemDetails {
  status: number;
  title: string;
  detail?: string;
  /** Mensagens por campo nos erros de validação. */
  errors?: Record<string, string[]>;
  /** Identifica casos em que a tela reage de um jeito próprio. */
  codigo?: CodigoProblema;
}

export type CodigoProblema =
  | 'credenciais_invalidas'
  | 'empresa_suspensa'
  | 'usuario_inativo'
  | 'cnpj_cadastrado'
  | 'email_cadastrado'
  | 'documento_duplicado'
  | 'proponente_nao_avalia';
