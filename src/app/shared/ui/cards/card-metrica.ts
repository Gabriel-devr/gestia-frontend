import { Component, input } from '@angular/core';
import { type Params, RouterLink } from '@angular/router';
import { Icone } from '../icone/icone';

/** Contador de painel, com um atalho opcional para resolver o que ele conta. */
@Component({
  selector: 'app-card-metrica',
  imports: [Icone, RouterLink],
  template: `
    <p class="rotulo">{{ rotulo() }}</p>
    <p class="valor">{{ valor() }}</p>
    @if (rota(); as rota) {
      <a class="ligacao" [routerLink]="rota" [queryParams]="parametros()">
        {{ acao() }}
        <app-icone nome="seta-direita" [tamanho]="14" />
      </a>
    }
  `,
  styles: `
    :host {
      display: block;
      min-height: 148px;
      padding: 19px;
      border: 1px solid var(--cor-borda);
      border-radius: var(--raio-3);
      background: var(--cor-superficie);
    }

    .rotulo {
      color: var(--cor-texto-secundario);
      font: var(--tipo-rotulo);
    }

    .valor {
      margin: 6px 0 12px;
      font: var(--tipo-numero);
      letter-spacing: var(--tracking-numero);
    }

    .ligacao {
      gap: 4px;
    }
  `,
})
export class CardMetrica {
  readonly rotulo = input.required<string>();
  readonly valor = input.required<number>();
  /** Verbo do atalho: "Aprovar decisões". */
  readonly acao = input<string>();
  readonly rota = input<string | readonly unknown[]>();
  readonly parametros = input<Params>();
}
