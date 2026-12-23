import { Component, input } from '@angular/core';
import { Icone } from '../icone/icone';
import type { NomeIcone } from '../icone/icones';

export type TomChip = 'neutro' | 'sucesso' | 'aviso' | 'erro' | 'info' | 'contorno';

/** Pílula de texto. Para os enums do domínio, use `app-chip-status`. */
@Component({
  selector: 'app-chip',
  imports: [Icone],
  template: `
    @if (icone(); as nome) {
      <app-icone [nome]="nome" [tamanho]="12" />
    }
    <ng-content />
  `,
  styles: `
    :host {
      display: inline-flex;
      flex: none;
      align-items: center;
      gap: 4px;
      height: 24px;
      padding: 0 10px;
      border-radius: var(--raio-pilula);
      font: var(--tipo-rotulo);
      white-space: nowrap;
      transition:
        background-color 160ms ease-out,
        color 160ms ease-out;
    }

    :host(.com-icone) {
      padding-left: 8px;
    }

    :host(.neutro) {
      background: var(--cor-rebaixada);
      color: var(--cor-texto-secundario);
    }

    :host(.sucesso) {
      background: var(--cor-sucesso-suave);
      color: var(--cor-sucesso);
    }

    :host(.aviso) {
      background: var(--cor-aviso-suave);
      color: var(--cor-aviso);
    }

    :host(.erro) {
      background: var(--cor-erro-suave);
      color: var(--cor-erro);
    }

    :host(.info) {
      background: var(--cor-info-suave);
      color: var(--cor-info);
    }

    :host(.contorno) {
      box-shadow: inset 0 0 0 1px var(--cor-borda-forte);
      background: var(--cor-superficie);
      color: var(--cor-tinta);
    }
  `,
  host: {
    '[class]': 'tom()',
    '[class.com-icone]': '!!icone()',
  },
})
export class Chip {
  readonly tom = input<TomChip>('neutro');
  readonly icone = input<NomeIcone>();
}
