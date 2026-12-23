import { afterNextRender, DestroyRef, type Injector } from '@angular/core';

const ID = 'acomodar';
const CURVA = 'cubic-bezier(0.23, 1, 0.32, 1)';

/**
 * Chame logo antes de mudar o que está na tela. Depois do redesenho, o que mudou de lugar desliza
 * de onde estava e o que é novo surge. O layout já é o final: nada espera a animação, e chamar de
 * novo no meio dela parte da posição atual.
 *
 * ```ts
 * acomodar(() => this.elemento.querySelectorAll('li'), this.injector);
 * this.itens.update(...);
 * ```
 */
export function acomodar(
  buscar: () => Iterable<HTMLElement>,
  injector: Injector,
  duracao = 200,
): void {
  if (!('animate' in Element.prototype)) return;
  // Uma resposta pode chegar depois de a pessoa sair da tela.
  if (injector.get(DestroyRef).destroyed) return;
  const antes = new Map([...buscar()].map((item) => [item, item.getBoundingClientRect()]));
  if (!antes.size) return;

  afterNextRender(
    () => {
      const semDeslocamento = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const itens = [...buscar()];
      for (const item of itens) {
        for (const animacao of item.getAnimations()) if (animacao.id === ID) animacao.cancel();
      }
      // Todas as medidas antes da primeira animação, para o navegador calcular o layout uma vez só.
      const depois = itens.map((item) => ({ item, lugar: item.getBoundingClientRect() }));
      const opcoes = { id: ID, duration: duracao, easing: CURVA };
      for (const { item, lugar } of depois) {
        const anterior = antes.get(item);
        if (!anterior) {
          item.animate({ opacity: [0, 1] }, opcoes);
          continue;
        }
        const x = anterior.left - lugar.left;
        const y = anterior.top - lugar.top;
        if (semDeslocamento || Math.abs(x) + Math.abs(y) < 1) continue;
        item.animate({ transform: [`translate(${x}px, ${y}px)`, 'none'] }, opcoes);
      }
    },
    { injector },
  );
}
