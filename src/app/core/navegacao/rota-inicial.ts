import type { AuthService } from '@core/auth/auth.service';

/** Primeira tela de cada papel depois do login. */
export function rotaInicial(auth: AuthService): string {
  switch (auth.papelSistema()) {
    case 'SuperAdmin':
      return '/plataforma/empresas';
    case 'Admin':
      return '/empresa/painel';
    case 'Usuario': {
      const equipe = auth.equipeSelecionada();
      if (!equipe) return '/minhas-acoes';
      const tela = equipe.papel === 'Diretor' ? 'painel' : 'assistente';
      return `/equipes/${equipe.equipeId}/${tela}`;
    }
    default:
      return '/login';
  }
}
