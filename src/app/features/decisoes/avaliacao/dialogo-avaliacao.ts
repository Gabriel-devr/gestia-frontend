import { Component, ElementRef, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { lerProblema } from '@core/http/problema';
import type { Decisao } from '@core/models';
import { Botao } from '@shared/ui/botao/botao';
import { Campo } from '@shared/ui/campo/campo';
import { Entrada } from '@shared/ui/campo/entrada';
import { Dialogo } from '@shared/ui/dialogo/dialogo';
import { focarPrimeiroErro } from '@shared/util/foco';
import { primeiroNome } from '@shared/util/texto';
import { mostrarErrosDaApi, preenchido } from '@shared/util/validadores';
import { DecisoesService } from '../data-access/decisoes.service';

export interface DadosDialogoAvaliacao {
  decisao: Pick<Decisao, 'id' | 'equipeId' | 'titulo' | 'propostaPor'>;
  resposta: 'aprovar' | 'rejeitar';
}

/** `ja-avaliada` quando alguém respondeu enquanto o diálogo estava aberto. */
export type ResultadoAvaliacao = Decisao | 'ja-avaliada';

/** Confirma a resposta a uma decisão. O comentário só é obrigatório para rejeitar. */
@Component({
  selector: 'app-dialogo-avaliacao',
  imports: [Botao, Campo, Dialogo, Entrada, ReactiveFormsModule],
  template: `
    <app-dialogo [titulo]="textos.titulo" [detalhe]="detalhe" [ocupado]="enviando()">
      <form id="form-avaliacao" [formGroup]="form" (ngSubmit)="enviar()" novalidate>
        <app-campo [rotulo]="textos.rotulo" [ajuda]="textos.ajuda">
          <textarea
            appEntrada
            formControlName="comentario"
            [placeholder]="textos.exemplo"
            [readonly]="enviando()"
          ></textarea>
        </app-campo>
      </form>
      <ng-container acoes>
        <button
          appBotao
          variante="texto"
          type="button"
          [bloqueado]="enviando()"
          (click)="ref.close()"
        >
          Cancelar
        </button>
        <button
          appBotao
          type="submit"
          form="form-avaliacao"
          [variante]="rejeitando ? 'perigo' : 'primario'"
          [carregando]="enviando()"
          [rotuloCarregando]="textos.andamento"
        >
          {{ textos.enviar }}
        </button>
      </ng-container>
    </app-dialogo>
  `,
})
export class DialogoAvaliacao {
  private readonly service = inject(DecisoesService);
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly ref = inject<MatDialogRef<DialogoAvaliacao, ResultadoAvaliacao>>(MatDialogRef);
  private readonly dados = inject<DadosDialogoAvaliacao>(MAT_DIALOG_DATA);

  protected readonly rejeitando = this.dados.resposta === 'rejeitar';
  protected readonly detalhe = `“${this.dados.decisao.titulo}”, proposta por ${this.dados.decisao.propostaPor.nome}.`;
  protected readonly textos = this.rejeitando
    ? {
        titulo: 'Rejeitar esta decisão?',
        rotulo: 'Motivo da rejeição',
        exemplo: 'Ex.: falta o parecer do Jurídico',
        ajuda: 'Obrigatório. Quem propôs vai ler este comentário.',
        enviar: 'Rejeitar decisão',
        andamento: 'Rejeitando…',
      }
    : {
        titulo: 'Aprovar esta decisão?',
        rotulo: 'Comentário (opcional)',
        exemplo: '',
        ajuda: `${primeiroNome(this.dados.decisao.propostaPor.nome)} vai ler este comentário.`,
        enviar: 'Aprovar decisão',
        andamento: 'Aprovando…',
      };

  protected readonly form = inject(NonNullableFormBuilder).group({
    comentario: [
      '',
      this.rejeitando ? preenchido('Escreva o motivo. Quem propôs vai ler este comentário.') : [],
    ],
  });
  protected readonly enviando = signal(false);

  protected enviar(): void {
    if (this.enviando()) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      focarPrimeiroErro(this.elemento);
      return;
    }
    const { id, equipeId } = this.dados.decisao;
    const comentario = this.form.getRawValue().comentario.trim();
    this.enviando.set(true);
    (this.rejeitando
      ? this.service.rejeitar(equipeId, id, { comentario })
      : this.service.aprovar(equipeId, id, comentario ? { comentario } : {})
    ).subscribe({
      next: (decisao) => this.ref.close(decisao),
      error: (erro: unknown) => {
        this.enviando.set(false);
        if (lerProblema(erro).status === 409) this.ref.close('ja-avaliada');
        else if (mostrarErrosDaApi(this.form, erro)) focarPrimeiroErro(this.elemento);
      },
    });
  }
}
