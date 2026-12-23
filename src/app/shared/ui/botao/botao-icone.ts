import { Component, effect, inject, input } from '@angular/core';
import { MatTooltip } from '@angular/material/tooltip';
import { Dica } from '../dica/dica';
import { Icone } from '../icone/icone';
import type { NomeIcone } from '../icone/icones';

/** `<button appBotaoIcone="fechar" rotulo="Fechar"></button>`. O rótulo também vira a dica. */
@Component({
  // eslint-disable-next-line @angular-eslint/component-selector -- mantém o <button> nativo
  selector: 'button[appBotaoIcone]',
  imports: [Icone],
  template: `<app-icone [nome]="appBotaoIcone()" [tamanho]="tamanho() === 'compacto' ? 16 : 20" />`,
  hostDirectives: [Dica],
  styles: `
    :host {
      display: inline-grid;
      flex: none;
      place-items: center;
      width: 40px;
      height: 40px;
      padding: 0;
      border: 0;
      border-radius: var(--raio-2);
      background: transparent;
      color: var(--cor-tinta);
      cursor: pointer;
      transition: background-color var(--tempo-cor) ease-out;
    }

    :host(.compacto) {
      width: 32px;
      height: 32px;
    }

    :host(:hover),
    :host([aria-expanded='true']) {
      background: var(--cor-rebaixada);
    }

    :host(:active) {
      background: var(--cor-borda);
    }

    :host(:disabled) {
      background: transparent;
      color: var(--cor-texto-desabilitado);
      cursor: not-allowed;
    }
  `,
  host: {
    type: 'button',
    '[class.compacto]': "tamanho() === 'compacto'",
    '[attr.aria-label]': 'rotulo()',
  },
})
export class BotaoIcone {
  readonly appBotaoIcone = input.required<NomeIcone>();
  readonly rotulo = input.required<string>();
  /** `compacto`, de 32 px, é o das linhas de tabela. */
  readonly tamanho = input<'padrao' | 'compacto'>('padrao');

  constructor() {
    const dica = inject(MatTooltip, { self: true });
    effect(() => (dica.message = this.rotulo()));
  }
}
