import { booleanAttribute, Component, effect, inject, input } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatDialogRef, MatDialogTitle } from '@angular/material/dialog';

/**
 * Moldura de um diálogo aberto por `Dialogos`: título, detalhe, corpo e ações.
 *
 * ```html
 * <app-dialogo titulo="Criar ação" [ocupado]="enviando()">
 *   <form>...</form>
 *   <ng-container acoes>...botões...</ng-container>
 * </app-dialogo>
 * ```
 *
 * Esc fecha. Clicar no véu só fecha se nada foi digitado. Com `ocupado`, nada fecha.
 */
@Component({
  selector: 'app-dialogo',
  imports: [MatDialogTitle],
  template: `
    <div class="texto">
      <h2 matDialogTitle>{{ titulo() }}</h2>
      @if (detalhe()) {
        <p>{{ detalhe() }}</p>
      }
    </div>
    <div class="corpo"><ng-content /></div>
    <div class="acoes"><ng-content select="[acoes]" /></div>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: 20px;
      padding: 24px;
    }

    .texto > h2 {
      margin: 0;
      padding: 0;
      font: var(--tipo-titulo-3);
      letter-spacing: normal;
      overflow-wrap: break-word;

      &::before {
        display: none;
      }
    }

    p {
      margin-top: 8px;
      color: var(--cor-texto-secundario);
    }

    .corpo:empty {
      display: none;
    }

    .acoes {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      padding-top: 4px;
    }
  `,
  host: {
    '(input)': 'digitou = true',
    '(change)': 'digitou = true',
  },
})
export class Dialogo {
  private readonly ref = inject(MatDialogRef);

  readonly titulo = input.required<string>();
  readonly detalhe = input<string>();
  /** Um envio está em curso. */
  readonly ocupado = input(false, { transform: booleanAttribute });

  protected digitou = false;

  constructor() {
    // O Material fecharia no véu mesmo com o formulário preenchido; aqui decidimos caso a caso.
    this.ref.disableClose = true;

    this.ref
      .backdropClick()
      .pipe(takeUntilDestroyed())
      .subscribe(() => {
        if (!this.digitou) this.fechar();
      });
    this.ref
      .keydownEvents()
      .pipe(takeUntilDestroyed())
      .subscribe((evento) => {
        if (evento.key !== 'Escape' || evento.defaultPrevented) return;
        evento.preventDefault();
        this.fechar();
      });

    // Um envio que falhou deixa o que foi digitado; não trate como diálogo intocado.
    effect(() => {
      if (this.ocupado()) this.digitou = true;
    });
  }

  private fechar(): void {
    if (!this.ocupado()) this.ref.close();
  }
}
