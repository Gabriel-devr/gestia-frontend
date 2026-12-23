import { inject } from '@angular/core';
import { type CanActivateFn, Router } from '@angular/router';
import { AuthService } from '@core/auth/auth.service';
import { RELER_SESSAO } from '@core/navegacao/sem-permissao';
import { catchError, map, of, timeout } from 'rxjs';

/**
 * Quando é a API que recusa, o papel ou o vínculo mudou depois da entrada, e o que está em memória
 * levaria de volta à página recusada. Relê a sessão uma vez antes de abrir a tela; se não der, ela
 * abre com o que há.
 */
export const sessaoAtualizadaGuard: CanActivateFn = () => {
  if (!inject(Router).currentNavigation()?.extras.state?.[RELER_SESSAO]) return true;
  return inject(AuthService)
    .recarregar()
    .pipe(
      timeout(5000),
      map(() => true),
      catchError(() => of(true)),
    );
};
