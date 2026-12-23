import { Directive, forwardRef, inject } from '@angular/core';
import { MatSelect } from '@angular/material/select';
import { ControleDeCampo } from './controle';

/** Select de um `app-campo`: `<mat-select appSelecao formControlName="tipo">`. */
@Directive({
  selector: 'mat-select[appSelecao]',
  providers: [{ provide: ControleDeCampo, useExisting: forwardRef(() => Selecao) }],
  host: {
    class: 'campo-selecao',
    '[attr.aria-describedby]': 'descritoPor()',
  },
})
export class Selecao extends ControleDeCampo {
  readonly select = inject(MatSelect, { self: true });

  constructor() {
    super();
    this.select.id = this.id;
    this.select.ariaLabelledby = `${this.id}-rotulo`;
  }
}
