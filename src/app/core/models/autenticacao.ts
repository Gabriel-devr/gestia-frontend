import type { Usuario } from './usuario';

export interface Credenciais {
  email: string;
  senha: string;
}

export interface RespostaLogin {
  token: string;
  usuario: Usuario;
}

export interface RedefinirSenhaComToken {
  token: string;
  novaSenha: string;
}
