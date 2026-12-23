import { booleanAttribute, Component, input } from '@angular/core';

/**
 * Número da fonte. Como `<button appMarcador>`, abre o trecho; como `<span appMarcador>`, só
 * identifica a fonte. O desenho tem 18 px e a área de clique, 24.
 */
@Component({
  // eslint-disable-next-line @angular-eslint/component-selector -- mantém o <button> nativo
  selector: 'button[appMarcador], span[appMarcador]',
  template: `<span class="so-leitor">Fonte </span>{{ appMarcador() }}`,
  styles: `
    :host {
      position: relative;
      display: inline-grid;
      flex: none;
      place-items: center;
      width: 18px;
      height: 18px;
      padding: 0;
      border: 0;
      border-radius: var(--raio-1);
      background: var(--cor-marcador);
      color: var(--cor-tinta);
      font: var(--tipo-marcador);
      transition:
        background-color var(--tempo-cor) ease-out,
        color var(--tempo-cor) ease-out,
        box-shadow var(--tempo-cor) ease-out;
    }

    :host(button) {
      cursor: pointer;
    }

    :host(button)::after {
      position: absolute;
      inset: -3px;
      content: '';
    }

    :host(button:hover),
    :host(.realcado) {
      box-shadow: inset 0 0 0 1.5px var(--cor-tinta);
    }

    :host(button:focus-visible) {
      box-shadow: 0 0 0 2px var(--cor-superficie);
    }

    :host(.ativo) {
      background: var(--cor-marcador-ativo);
      color: var(--cor-marcador);
    }
  `,
  host: {
    class: 'marcador',
    '[class.ativo]': 'ativo()',
    '[class.realcado]': 'realcado()',
  },
})
export class Marcador {
  readonly appMarcador = input.required<number>();
  /** O trecho desta fonte está aberto. */
  readonly ativo = input(false, { transform: booleanAttribute });
  /** O mouse ou o foco está no card correspondente. */
  readonly realcado = input(false, { transform: booleanAttribute });
}
