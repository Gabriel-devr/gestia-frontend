import { Component, ElementRef, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { Botao } from '@shared/ui/botao/botao';
import { Campo } from '@shared/ui/campo/campo';
import { Entrada } from '@shared/ui/campo/entrada';
import { Dialogo } from '@shared/ui/dialogo/dialogo';
import { focarPrimeiroErro } from '@shared/util/foco';

/** Diálogo com formulário: o erro mantém aberto e leva o foco ao campo. */
@Component({
  selector: 'app-dialogo-exemplo',
  imports: [Botao, Campo, Dialogo, Entrada, ReactiveFormsModule],
  template: `
    <app-dialogo
      titulo="Rejeitar esta decisão?"
      detalhe="“Encaminhar aditivos acima de R$ 50 mil ao Jurídico”, proposta por Rafael Nunes."
    >
      <form id="rejeitar" [formGroup]="formulario" (ngSubmit)="enviar()">
        <app-campo
          rotulo="Motivo da rejeição"
          ajuda="Obrigatório. Quem propôs vai ler este comentário."
          [mensagens]="{ required: 'Escreva o motivo. Quem propôs vai ler este comentário.' }"
        >
          <textarea
            appEntrada
            formControlName="comentario"
            placeholder="Ex.: falta o parecer do Jurídico"
          ></textarea>
        </app-campo>
      </form>
      <ng-container acoes>
        <button appBotao variante="texto" type="button" (click)="ref.close()">Cancelar</button>
        <button appBotao variante="perigo" type="submit" form="rejeitar">Rejeitar decisão</button>
      </ng-container>
    </app-dialogo>
  `,
})
export class DialogoExemplo {
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly ref = inject<MatDialogRef<DialogoExemplo>>(MatDialogRef);
  protected readonly formulario = new FormGroup({
    comentario: new FormControl('', { nonNullable: true, validators: Validators.required }),
  });

  protected enviar(): void {
    if (this.formulario.valid) this.ref.close();
    else focarPrimeiroErro(this.elemento);
  }
}
