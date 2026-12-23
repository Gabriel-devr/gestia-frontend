import { inject } from '@angular/core';
import { type GuardResult, Router, type RouterStateSnapshot } from '@angular/router';
import { AuthService } from '@core/auth/auth.service';
import type { UsuarioAtual } from '@core/models';
import { paraLogin } from '@core/navegacao/para-login';
import { catchError, map, type Observable, of } from 'rxjs';

/**
 * Espera a sessão carregar e só então decide. Cada guard faz isso por conta própria porque o
 * roteador avalia em paralelo os que estão na mesma rota.
 */
export function comSessao(
  destino: RouterStateSnapshot,
  decidir: (usuario: UsuarioAtual, auth: AuthService, router: Router) => GuardResult,
): Observable<GuardResult> {
  const auth = inject(AuthService);
  const router = inject(Router);

  return auth.carregar().pipe(
    map((usuario) => (usuario ? decidir(usuario, auth, router) : paraLogin(router, destino.url))),
    // Num 401 o interceptor já encerrou a sessão. Se o token continua, a falha foi do servidor.
    catchError(() =>
      of(auth.token() ? router.createUrlTree(['/indisponivel']) : paraLogin(router, destino.url)),
    ),
  );
}
