import type { CanActivateFn } from '@angular/router';
import type { PapelSistema } from '@core/models';
import { comSessao } from './sessao';

/** Libera a rota só para os papéis de sistema informados. */
export function papelSistemaGuard(...papeis: PapelSistema[]): CanActivateFn {
  return (_rota, estado) =>
    comSessao(estado, (usuario, _auth, router) =>
      papeis.includes(usuario.papelSistema) ? true : router.parseUrl('/sem-permissao'),
    );
}
