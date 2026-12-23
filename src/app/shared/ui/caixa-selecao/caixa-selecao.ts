import { Component, ViewEncapsulation } from '@angular/core';

/**
 * Checkbox nativo com o desenho da Gestia.
 *
 * ```html
 * <label appCaixaSelecao><input type="checkbox" formControlName="lembrar" />Lembrar</label>
 * ```
 */
@Component({
  // eslint-disable-next-line @angular-eslint/component-selector -- mantém o <label> nativo
  selector: 'label[appCaixaSelecao]',
  template: `<ng-content />`,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './caixa-selecao.scss',
  host: { class: 'caixa-selecao' },
})
export class CaixaSelecao {}
