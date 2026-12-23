import { Component, input } from '@angular/core';
import { Avatar } from '../avatar/avatar';

/** Pessoa com iniciais, nome e e-mail, em tabelas e diálogos. */
@Component({
  selector: 'app-celula-pessoa',
  imports: [Avatar],
  template: `
    <app-avatar [nome]="nome()" />
    <div>
      <p class="nome">{{ nome() }}</p>
      <p class="email">{{ email() }}</p>
    </div>
  `,
  styles: `
    :host {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    div {
      min-width: 0;
      overflow-wrap: anywhere;
    }

    .nome {
      font: var(--tipo-corpo-destaque);
    }

    .email {
      color: var(--cor-texto-secundario);
      font: var(--tipo-legenda);
    }
  `,
})
export class CelulaPessoa {
  readonly nome = input.required<string>();
  readonly email = input.required<string>();
}
