import { Component, input } from '@angular/core';

/** Primeira coluna das tabelas: o título em destaque e, embaixo, um apoio em legenda. */
@Component({
  selector: 'app-celula-titulo',
  template: `
    <p class="titulo">{{ titulo() }}</p>
    @if (apoio()) {
      <p class="apoio">{{ apoio() }}</p>
    }
  `,
  styles: `
    .titulo {
      font: var(--tipo-corpo-destaque);
    }

    .apoio {
      margin-top: 2px;
      color: var(--cor-texto-secundario);
      font: var(--tipo-legenda);
    }
  `,
})
export class CelulaTitulo {
  readonly titulo = input.required<string>();
  readonly apoio = input<string>();
}
