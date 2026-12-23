import { inject } from '@angular/core';
import { type CanActivateFn, Router } from '@angular/router';
import { AuthService } from '@core/auth/auth.service';
import { rotaInicial } from '@core/navegacao/rota-inicial';
import { catchError, map, of } from 'rxjs';
import { comSessao } from './sessao';

/** Exige sessão. Sem ela, vai ao login e guarda para onde a pessoa queria ir. */
export const authGuard: CanActivateFn = (_rota, estado) => comSessao(estado, () => true);

/** Leva à primeira tela do papel. Usado na raiz do site. */
export const inicioGuard: CanActivateFn = (_rota, estado) =>
  comSessao(estado, (_usuario, auth, router) => router.parseUrl(rotaInicial(auth)));

/** Login e cadastro são só para quem ainda não entrou. */
export const visitanteGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.carregar().pipe(
    map((usuario) => (usuario ? router.parseUrl(rotaInicial(auth)) : true)),
    catchError(() => of(true)),
  );
};
