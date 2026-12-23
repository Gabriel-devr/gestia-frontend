import { computed, linkedSignal, type Signal, type WritableSignal } from '@angular/core';

export const ITENS_POR_PAGINA = 8;

export interface Pagina<T> {
  /** Começa em 1. Ligue a `[(pagina)]` do `app-paginacao`. */
  pagina: WritableSignal<number>;
  visiveis: Signal<T[]>;
}

/**
 * Página de uma lista que já está toda na tela. Mudar o filtro volta à primeira; se a lista
 * encolher, a página recua até a última que existe.
 */
export function paginar<T>(
  itens: Signal<readonly T[]>,
  filtro: Signal<unknown>,
  tamanho: number | Signal<number> = ITENS_POR_PAGINA,
): Pagina<T> {
  const porPagina = typeof tamanho === 'number' ? () => tamanho : tamanho;
  const ultima = computed(() => Math.max(1, Math.ceil(itens().length / porPagina())));
  const pagina = linkedSignal<{ filtro: unknown; ultima: number }, number>({
    source: () => ({ filtro: filtro(), ultima: ultima() }),
    computation: (atual, anterior) =>
      anterior && anterior.source.filtro === atual.filtro
        ? Math.min(anterior.value, atual.ultima)
        : 1,
  });
  const visiveis = computed(() =>
    itens().slice((pagina() - 1) * porPagina(), pagina() * porPagina()),
  );
  return { pagina, visiveis };
}
