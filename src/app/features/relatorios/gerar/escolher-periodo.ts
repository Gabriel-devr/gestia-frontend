import { Component, ElementRef, inject } from '@angular/core';
import {
  type AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  type ValidationErrors,
} from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import type { DataSemHora, GerarRelatorio } from '@core/models';
import { Botao } from '@shared/ui/botao/botao';
import { Campo } from '@shared/ui/campo/campo';
import { Entrada } from '@shared/ui/campo/entrada';
import { Dialogo } from '@shared/ui/dialogo/dialogo';
import { hoje } from '@shared/util/datas';
import { focarPrimeiroErro } from '@shared/util/foco';

function informada({ value }: AbstractControl<DataSemHora>): ValidationErrors | null {
  return value ? null : { data: 'Informe a data.' };
}

function fimValido({ value, parent }: AbstractControl<DataSemHora>): ValidationErrors | null {
  const inicio = (parent?.get('periodoInicio')?.value ?? '') as DataSemHora;
  if (value > hoje()) return { fim: 'Use uma data até hoje.' };
  if (value && inicio && value < inicio) return { fim: 'O fim vem antes do início.' };
  return null;
}

/** Pede o período e fecha com ele; quem abriu cuida de gerar o relatório. */
@Component({
  selector: 'app-escolher-periodo',
  imports: [Botao, Campo, Dialogo, Entrada, ReactiveFormsModule],
  template: `
    <app-dialogo
      titulo="Gerar relatório"
      detalhe="Escolha o período. Entram as decisões, as ações e os documentos da equipe."
    >
      <form id="form-periodo" [formGroup]="form" (ngSubmit)="enviar()" novalidate>
        <app-campo rotulo="Início">
          <input appEntrada type="date" formControlName="periodoInicio" [max]="hoje" />
        </app-campo>
        <app-campo rotulo="Fim">
          <input appEntrada type="date" formControlName="periodoFim" [max]="hoje" />
        </app-campo>
      </form>
      <ng-container acoes>
        <button appBotao variante="texto" type="button" (click)="ref.close()">Cancelar</button>
        <button appBotao variante="primario" type="submit" form="form-periodo">
          Gerar relatório
        </button>
      </ng-container>
    </app-dialogo>
  `,
  styles: `
    form {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px;
      align-items: start;
    }
  `,
})
export class EscolherPeriodo {
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly ref = inject<MatDialogRef<EscolherPeriodo, GerarRelatorio>>(MatDialogRef);

  protected readonly hoje = hoje();
  protected readonly form = inject(NonNullableFormBuilder).group({
    periodoInicio: [`${this.hoje.slice(0, 7)}-01`, informada],
    periodoFim: [this.hoje, [informada, fimValido]],
  });

  protected enviar(): void {
    // O início pode ter mudado depois da última conferência do fim.
    this.form.controls.periodoFim.updateValueAndValidity();
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      focarPrimeiroErro(this.elemento);
      return;
    }
    this.ref.close(this.form.getRawValue());
  }
}
