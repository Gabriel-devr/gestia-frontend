import type { DataHora, Id } from './comum';

export const STATUS_ORGANIZACAO = ['Ativa', 'Suspensa'] as const;
export type StatusOrganizacao = (typeof STATUS_ORGANIZACAO)[number];

export interface Organizacao {
  id: Id;
  nome: string;
  cnpj: string;
  status: StatusOrganizacao;
  criadoEm: DataHora;
}

/** O que o SuperAdmin vê de uma empresa: cadastro e contadores, nunca conteúdo. */
export interface EmpresaDaPlataforma extends Organizacao {
  totalUsuarios: number;
  totalDocumentos: number;
  consultasNoMes: number;
}

export interface FiltroEmpresas {
  status?: StatusOrganizacao;
  /** Trecho do nome ou do CNPJ. */
  busca?: string;
}

export interface CadastrarEmpresa {
  empresa: { nome: string; cnpj: string };
  admin: { nome: string; email: string; senha: string };
}
