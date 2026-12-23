import { DestroyRef, effect, inject, Injector, untracked } from '@angular/core';
import { Router } from '@angular/router';

/**
 * Para o que uma tela faz quando uma resposta demorada chega, como navegar. Devolve uma função que
 * só executa se a tela ainda existir. Se a pessoa já está a caminho de outra, espera para ver: ao
 * chegar lá, nada acontece; se ela desistir de sair, a ação vale.
 */
export function enquantoNaTela(): (fazer: () => void) => void {
  const destruicao = inject(DestroyRef);
  const injector = inject(Injector);
  const router = inject(Router);

  return (fazer) => {
    if (destruicao.destroyed) return;
    if (!untracked(router.currentNavigation)) {
      fazer();
      return;
    }
    const espera = effect(
      () => {
        if (router.currentNavigation()) return;
        espera.destroy();
        untracked(fazer);
      },
      { injector },
    );
  };
}
