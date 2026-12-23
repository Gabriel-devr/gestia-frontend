import { Component, input } from '@angular/core';

/** Busca ou filtro sem resultado. Neutro, dentro da própria tabela: `<app-sem-resultado vazio>`. */
@Component({
  selector: 'app-sem-resultado',
  template: `
    <h3>{{ titulo() }}</h3>
    <p>{{ descricao() }}</p>
    <ng-content />
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
    }

    h3 {
      font: var(--tipo-titulo-4);
    }

    p {
      margin: 4px 0 12px;
      color: var(--cor-texto-secundario);
    }
  `,
  host: { role: 'status' },
})
export class SemResultado {
  readonly titulo = input.required<string>();
  readonly descricao = input.required<string>();
}
