import type { Router, UrlTree } from '@angular/router';

const PUBLICAS = ['/login', '/cadastro', '/esqueci-senha', '/redefinir-senha'];

/** Rota do login que lembra, em `voltar`, a página a reabrir depois da entrada. */
export function paraLogin(router: Router, destino: string): UrlTree {
  const semRetorno = destino === '/' || PUBLICAS.some((rota) => destino.startsWith(rota));
  return router.createUrlTree(['/login'], {
    queryParams: semRetorno ? {} : { voltar: destino },
  });
}
