import type { Router, UrlTree } from '@angular/router';

const PUBLICAS = ['/login', '/plataforma/login', '/cadastro', '/esqueci-senha', '/redefinir-senha'];

/** Quem opera a plataforma entra por outro endereço. */
export function rotaDeLogin(destino: string): string {
  return destino.startsWith('/plataforma') ? '/plataforma/login' : '/login';
}

/** Rota do login que lembra, em `voltar`, a página a reabrir depois da entrada. */
export function paraLogin(router: Router, destino: string): UrlTree {
  const semRetorno = destino === '/' || PUBLICAS.some((rota) => destino.startsWith(rota));
  return router.createUrlTree([rotaDeLogin(destino)], {
    queryParams: semRetorno ? {} : { voltar: destino },
  });
}
