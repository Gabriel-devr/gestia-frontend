import { Component, input } from '@angular/core';

/** Título de um bloco da página, com a quantidade ao lado quando ele é uma lista. */
@Component({
  selector: 'app-titulo-secao',
  template: `
    <h2>{{ titulo() }}</h2>
    @if (contagem() !== undefined) {
      <span>{{ contagem() }}</span>
    }
  `,
  styles: `
    :host {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    h2 {
      font: var(--tipo-titulo-3);
    }

    span {
      color: var(--cor-texto-secundario);
    }
  `,
})
export class TituloSecao {
  readonly titulo = input.required<string>();
  readonly contagem = input<number>();
}
