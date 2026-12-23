import type { DataHora, Id } from './comum';
import type { EquipeDoUsuario, MinhaEquipe, PapelEquipe } from './equipe';

export const PAPEIS_SISTEMA = ['SuperAdmin', 'Admin', 'Usuario'] as const;
export type PapelSistema = (typeof PAPEIS_SISTEMA)[number];

export interface Usuario {
  id: Id;
  nome: string;
  email: string;
  papelSistema: PapelSistema;
  /** Nulo só para o SuperAdmin. */
  organizacaoId: Id | null;
}

/** Resposta de `GET /api/me`. */
export interface UsuarioAtual extends Usuario {
  organizacaoNome: string | null;
  equipes: MinhaEquipe[];
}

/** Linha da tela Usuários do Admin. */
export interface UsuarioDaEmpresa {
  id: Id;
  nome: string;
  email: string;
  papelSistema: Exclude<PapelSistema, 'SuperAdmin'>;
  ativo: boolean;
  criadoEm: DataHora;
  equipes: EquipeDoUsuario[];
}

/** Pessoa ativa da empresa que pode entrar numa equipe. */
export interface PessoaDaEmpresa {
  id: Id;
  nome: string;
  email: string;
}

export interface CadastrarMembro {
  nome: string;
  email: string;
  equipeId: Id;
  papel: PapelEquipe;
  /** Senha inicial, entregue à pessoa por quem a cadastrou. */
  senha: string;
}
