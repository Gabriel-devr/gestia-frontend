import { Component, input } from '@angular/core';
import { type Params, RouterLink } from '@angular/router';
import { Icone } from '../icone/icone';

/** Volta à tela anterior, dizendo qual é: `<app-link-voltar [rota]="...">Voltar para a resposta`. */
@Component({
  selector: 'app-link-voltar',
  imports: [Icone, RouterLink],
  template: `
    <a [routerLink]="rota()" [queryParams]="parametros()">
      <app-icone nome="voltar" [tamanho]="16" />
      <ng-content />
    </a>
  `,
  styles: `
    :host {
      display: flex;
      height: 24px;
    }

    a {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      border-radius: var(--raio-1);
      color: var(--cor-tinta);
      font: var(--tipo-corpo-destaque);
      text-decoration: none;

      &:hover {
        text-decoration: underline;
      }
    }
  `,
})
export class LinkVoltar {
  readonly rota = input.required<string | readonly unknown[]>();
  readonly parametros = input<Params>();
}
