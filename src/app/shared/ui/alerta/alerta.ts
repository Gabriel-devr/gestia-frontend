import { Component, ElementRef, inject, input } from '@angular/core';
import { Icone } from '../icone/icone';

/**
 * Problema do envio inteiro, acima dos campos. `erro`: dá para corrigir e tentar de novo.
 * `aviso`: depende de outra pessoa. Chame `focar()` depois do envio que falhou.
 */
@Component({
  selector: 'app-alerta',
  imports: [Icone],
  template: `
    <app-icone nome="alerta" [tamanho]="20" />
    <div>
      <p class="titulo">{{ titulo() }}</p>
      <div class="detalhe"><ng-content /></div>
    </div>
  `,
  styles: `
    :host {
      display: flex;
      gap: 12px;
      padding: 14px 16px;
      border-radius: var(--raio-2);
    }

    :host(.erro) {
      background: var(--cor-erro-suave);
    }

    :host(.aviso) {
      background: var(--cor-aviso-suave);
    }

    app-icone {
      margin-top: 1px;
    }

    :host(.erro) app-icone {
      color: var(--cor-erro);
    }

    :host(.aviso) app-icone {
      color: var(--cor-aviso);
    }

    .titulo {
      font: var(--tipo-corpo-destaque);
    }

    .detalhe {
      margin-top: 2px;
      color: var(--cor-texto-secundario);
    }

    .detalhe:empty {
      display: none;
    }
  `,
  host: { role: 'alert', tabindex: '-1', '[class]': 'tipo()' },
})
export class Alerta {
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly titulo = input.required<string>();
  readonly tipo = input<'erro' | 'aviso'>('erro');

  focar(): void {
    this.elemento.nativeElement.focus();
  }
}
