import { DestroyRef, Directive, type DoCheck, inject, signal } from '@angular/core';
import {
  type AbstractControl,
  FormGroupDirective,
  FormResetEvent,
  NgControl,
  type ValidationErrors,
} from '@angular/forms';
import { merge, type Subscription } from 'rxjs';

let proximoId = 0;

/**
 * O que o `app-campo` precisa saber do controle dentro dele, seja um input ou um select.
 * O erro só aparece depois que a pessoa sai do campo ou tenta enviar.
 */
@Directive()
export abstract class ControleDeCampo implements DoCheck {
  private readonly ngControl = inject(NgControl, { optional: true, self: true });
  private readonly formulario = inject(FormGroupDirective, { optional: true });

  readonly id = `campo-${++proximoId}`;
  readonly erros = signal<ValidationErrors | null>(null);
  readonly desabilitado = signal(false);
  readonly descritoPor = signal<string | null>(null);

  private observado: AbstractControl | null = null;
  private inscricao?: Subscription;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.inscricao?.unsubscribe());
  }

  /** O `formControlName` só resolve o controle depois do construtor, e pode trocá-lo. */
  ngDoCheck(): void {
    const controle = this.ngControl?.control ?? null;
    if (controle === this.observado) return;
    this.observado = controle;
    this.inscricao?.unsubscribe();
    if (!controle) return;
    this.inscricao = merge(controle.events, controle.root.events).subscribe((evento) => {
      this.atualizar();
      // O `resetForm` avisa antes de limpar o `submitted`.
      if (evento instanceof FormResetEvent) queueMicrotask(() => this.atualizar());
    });
    this.atualizar();
  }

  private atualizar(): void {
    const controle = this.observado;
    if (!controle) return;
    const mostrar = controle.touched || !!this.formulario?.submitted;
    this.erros.set(mostrar && controle.invalid ? controle.errors : null);
    this.desabilitado.set(controle.disabled);
  }
}
