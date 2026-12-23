import type { ActivatedRouteSnapshot, CanActivateFn } from '@angular/router';
import type { PapelEquipe } from '@core/models';
import { comSessao } from './sessao';

interface OpcoesPapelEquipe {
  /** O Admin não é membro de equipe; entra só onde a tela o prevê, como em Documentos. */
  admin?: boolean;
}

/**
 * Libera a rota conforme o papel na equipe do parâmetro `equipeId` e deixa essa equipe
 * selecionada, para que o menu acompanhe um link aberto direto.
 */
export function papelEquipeGuard(
  papeis: readonly PapelEquipe[],
  { admin = false }: OpcoesPapelEquipe = {},
): CanActivateFn {
  return (rota, estado) =>
    comSessao(estado, (usuario, auth, router) => {
      const equipeId = lerEquipeId(rota);
      const papel = equipeId ? auth.papelEm(equipeId) : null;
      const adminLiberado =
        admin && usuario.papelSistema === 'Admin' && !!equipeId && auth.acessaEquipe(equipeId);

      if (equipeId && ((papel && papeis.includes(papel)) || adminLiberado)) {
        auth.selecionarEquipe(equipeId);
        return true;
      }
      return router.parseUrl('/sem-permissao');
    });
}

/** Para telas sem equipe na URL: basta ter o papel em pelo menos uma. */
export function papelEmAlgumaEquipeGuard(papel: PapelEquipe): CanActivateFn {
  return (_rota, estado) =>
    comSessao(estado, (_usuario, auth, router) =>
      auth.equipes().some((e) => e.papel === papel) ? true : router.parseUrl('/sem-permissao'),
    );
}

function lerEquipeId(rota: ActivatedRouteSnapshot | null): string | null {
  for (let atual = rota; atual; atual = atual.parent) {
    const equipeId = atual.paramMap.get('equipeId');
    if (equipeId) return equipeId;
  }
  return null;
}
