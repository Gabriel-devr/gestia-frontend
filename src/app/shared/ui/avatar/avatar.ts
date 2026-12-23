import { Component, computed, input } from '@angular/core';

/** Iniciais da pessoa. Decorativo: mostre sempre o nome ao lado. */
@Component({
  selector: 'app-avatar',
  template: `{{ iniciais() }}`,
  styles: `
    :host {
      display: inline-grid;
      flex: none;
      place-items: center;
      border-radius: var(--raio-pilula);
      background: var(--cor-lilas-claro);
      color: var(--cor-tinta);
      font: var(--tipo-cabecalho-tabela);
    }
  `,
  host: {
    'aria-hidden': 'true',
    '[style.width.px]': 'tamanho()',
    '[style.height.px]': 'tamanho()',
  },
})
export class Avatar {
  readonly nome = input.required<string>();
  /** 28 px nas listas de ações. */
  readonly tamanho = input(32);

  protected readonly iniciais = computed(() => {
    const partes = this.nome().trim().split(/\s+/);
    const ultima = partes.length > 1 ? partes[partes.length - 1] : '';
    return ((partes[0]?.[0] ?? '') + (ultima[0] ?? '')).toLocaleUpperCase('pt-BR');
  });
}
