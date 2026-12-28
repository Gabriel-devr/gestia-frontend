import type { DataHora, Id, Pessoa } from './comum';

export const PAPEIS_EQUIPE = ['Diretor', 'Colaborador'] as const;
export type PapelEquipe = (typeof PAPEIS_EQUIPE)[number];

/** Vínculo de uma pessoa com uma equipe, visto a partir da pessoa. */
export interface EquipeDoUsuario {
  equipeId: Id;
  nome: string;
  papel: PapelEquipe;
}

/** Equipe de quem está logado, como o seletor a mostra. */
export interface MinhaEquipe extends EquipeDoUsuario {
  totalMembros: number;
}

/** Vínculo visto a partir da equipe. */
export interface MembroEquipe {
  usuarioId: Id;
  nome: string;
  email: string;
  papel: PapelEquipe;
  ativo: boolean;
  entrouEm: DataHora;
  /** Se quem está logado pode redefinir a senha desta pessoa. */
  podeRedefinirSenha: boolean;
}

export interface EquipeResumo {
  id: Id;
  nome: string;
  descricao: string;
  ativa: boolean;
  diretores: Pessoa[];
  totalMembros: number;
}

export interface EquipeDetalhe extends EquipeResumo {
  membros: MembroEquipe[];
}

export interface AdicionarMembro {
  usuarioId: Id;
  papel: PapelEquipe;
}

/** Quem cria como Diretor entra na equipe como Diretor, mesmo sem aparecer em `membros`. */
export interface CriarEquipe {
  nome: string;
  descricao: string;
  membros: AdicionarMembro[];
}

export interface EditarEquipe {
  nome: string;
  descricao: string;
}
