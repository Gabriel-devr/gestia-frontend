import { Component, ElementRef, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { lerProblema } from '@core/http/problema';
import type { EquipeDetalhe, EquipeResumo } from '@core/models';
import { NotificacaoService } from '@core/notificacoes/notificacao.service';
import { EquipesService } from '@shared/data-access/equipes.service';
import { Botao } from '@shared/ui/botao/botao';
import { Campo } from '@shared/ui/campo/campo';
import { Entrada } from '@shared/ui/campo/entrada';
import { Dialogo } from '@shared/ui/dialogo/dialogo';
import { focarPrimeiroErro } from '@shared/util/foco';
import { mostrarErrosDaApi, preenchido } from '@shared/util/validadores';

/** Troca nome e descrição. Só o Admin edita. Fecha com a equipe salva. */
@Component({
  selector: 'app-editar-equipe',
  imports: [Botao, Campo, Dialogo, Entrada, ReactiveFormsModule],
  template: `
    <app-dialogo
      titulo="Editar equipe"
      detalhe="A mudança aparece para todos os membros."
      [ocupado]="enviando()"
    >
      <form id="editar-equipe" [formGroup]="formulario" (ngSubmit)="enviar()">
        <app-campo rotulo="Nome">
          <input appEntrada formControlName="nome" placeholder="Ex.: Obras" autocomplete="off" />
        </app-campo>
        <app-campo rotulo="Descrição (opcional)" ajuda="Aparece na lista de equipes.">
          <textarea appEntrada formControlName="descricao"></textarea>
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
          variante="primario"
          type="submit"
          form="editar-equipe"
          rotuloCarregando="Salvando…"
          [carregando]="enviando()"
        >
          Salvar
        </button>
      </ng-container>
    </app-dialogo>
  `,
  styles: `
    form {
      display: grid;
      gap: 20px;
    }
  `,
})
export class EditarEquipe {
  private readonly equipes = inject(EquipesService);
  private readonly notificacao = inject(NotificacaoService);
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly ref = inject<MatDialogRef<EditarEquipe, EquipeDetalhe>>(MatDialogRef);
  private readonly equipe = inject<EquipeResumo>(MAT_DIALOG_DATA);

  protected readonly enviando = signal(false);
  protected readonly formulario = inject(NonNullableFormBuilder).group({
    nome: [this.equipe.nome, preenchido('Dê um nome à equipe.')],
    descricao: [this.equipe.descricao],
  });

  protected enviar(): void {
    if (this.enviando()) return;
    if (this.formulario.invalid) {
      focarPrimeiroErro(this.elemento);
      return;
    }
    const { nome, descricao } = this.formulario.getRawValue();
    this.enviando.set(true);
    this.equipes
      .editar(this.equipe.id, { nome: nome.trim(), descricao: descricao.trim() })
      .subscribe({
        next: (equipe) => {
          this.notificacao.sucesso('Equipe atualizada', { detalhe: 'Nome e descrição salvos.' });
          this.ref.close(equipe);
        },
        error: (erro: unknown) => {
          this.enviando.set(false);
          const { status, detail } = lerProblema(erro);
          if (status === 409) this.formulario.controls.nome.setErrors({ servidor: detail });
          else if (!mostrarErrosDaApi(this.formulario, erro)) return;
          focarPrimeiroErro(this.elemento);
        },
      });
  }
}
