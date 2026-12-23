import type { AuthService } from '@core/auth/auth.service';
import { EMPTY, catchError } from 'rxjs';

/**
 * Relê as equipes da sessão em segundo plano, para o seletor do topo mostrar o número certo de
 * membros. A mudança já foi salva, então uma falha aqui não interessa a quem a fez.
 */
export function atualizarSeletor(auth: AuthService): void {
  auth
    .recarregar()
    .pipe(catchError(() => EMPTY))
    .subscribe();
}
