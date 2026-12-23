import type { CanActivateFn } from '@angular/router';
import type { PapelSistema } from '@core/models';
import { paraSemPermissao } from '@core/navegacao/sem-permissao';
import { comSessao } from './sessao';

/** Libera a rota só para o papel de sistema informado. */
export function papelSistemaGuard(papel: PapelSistema): CanActivateFn {
  return (_rota, estado) =>
    comSessao(estado, (usuario, _auth, router) =>
      usuario.papelSistema === papel
        ? true
        : paraSemPermissao(router, papel === 'Usuario' ? 'Membro' : papel),
    );
}
