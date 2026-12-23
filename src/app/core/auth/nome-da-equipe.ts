import type { Id } from '@core/models';
import type { AuthService } from './auth.service';

/** Nome de uma equipe da sessão, ou vazio se a pessoa não a acessa mais. */
export function nomeDaEquipe(auth: AuthService, equipeId: Id): string {
  return auth.equipes().find((equipe) => equipe.equipeId === equipeId)?.nome ?? '';
}
