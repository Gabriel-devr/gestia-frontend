import type { ActivatedRouteSnapshot, CanActivateFn } from '@angular/router';
import type { PapelEquipe } from '@core/models';
import { paraSemPermissao } from '@core/navegacao/sem-permissao';
import { comSessao } from './sessao';

interface OpcoesPapelEquipe {
  /** O Admin não é membro de equipe; entra só onde a tela o prevê, como em Documentos. */
  admin?: boolean;
}

/**
 * Libera a rota conforme o papel na equipe do parâmetro `equipeId` e deixa essa equipe
 * selecionada, para que o menu acompanhe um link aberto direto. Na recusa também: é do papel nessa
 * equipe que a tela sem permissão fala.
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

      if (equipeId) auth.selecionarEquipe(equipeId);
      if ((papel && papeis.includes(papel)) || adminLiberado) return true;
      const [unico] = papeis;
      return paraSemPermissao(router, papeis.length === 1 ? unico : 'Membro');
    });
}

/** Para telas sem equipe na URL: basta ter o papel em pelo menos uma. */
export function papelEmAlgumaEquipeGuard(papel: PapelEquipe): CanActivateFn {
  return (_rota, estado) =>
    comSessao(estado, (_usuario, auth, router) =>
      auth.equipes().some((e) => e.papel === papel) ? true : paraSemPermissao(router, papel),
    );
}

function lerEquipeId(rota: ActivatedRouteSnapshot | null): string | null {
  for (let atual = rota; atual; atual = atual.parent) {
    const equipeId = atual.paramMap.get('equipeId');
    if (equipeId) return equipeId;
  }
  return null;
}
