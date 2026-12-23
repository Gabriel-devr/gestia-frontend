import { Component, computed, ElementRef, inject, signal } from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSelectModule } from '@angular/material/select';
import { lerProblema } from '@core/http/problema';
import {
  type Id,
  type MembroEquipe,
  PAPEIS_EQUIPE,
  type PapelEquipe,
  type Pessoa,
} from '@core/models';
import { NotificacaoService } from '@core/notificacoes/notificacao.service';
import { EquipesService } from '@shared/data-access/equipes.service';
import { PessoasService } from '@shared/data-access/pessoas.service';
import { Alerta } from '@shared/ui/alerta/alerta';
import { Botao } from '@shared/ui/botao/botao';
import { Campo } from '@shared/ui/campo/campo';
import { Selecao } from '@shared/ui/campo/selecao';
import { Dialogo } from '@shared/ui/dialogo/dialogo';
import { focarPrimeiroErro } from '@shared/util/foco';
import { mostrarErrosDaApi } from '@shared/util/validadores';

export interface DadosAdicionarMembro {
  equipe: Pessoa;
  /** Quem já está na equipe e não deve aparecer na lista. */
  membros: Id[];
}

/** Vincula à equipe alguém que já tem conta na empresa. Abra por `DialogosDeEquipe`. */
@Component({
  selector: 'app-adicionar-membro',
  imports: [Alerta, Botao, Campo, Dialogo, MatSelectModule, ReactiveFormsModule, Selecao],
  templateUrl: './adicionar-membro.html',
  styles: `
    @use 'app/shared/equipes/formulario' as f;

    form {
      @include f.campos;
    }

    mat-option {
      padding-block: 6px;
    }

    .nome {
      display: block;
    }

    .email {
      display: block;
      color: var(--cor-texto-secundario);
      font: var(--tipo-legenda);
    }

    .ligacao {
      margin-top: 8px;
    }
  `,
})
export class AdicionarMembro {
  private readonly equipes = inject(EquipesService);
  private readonly pessoasService = inject(PessoasService);
  private readonly notificacao = inject(NotificacaoService);
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly ref = inject<MatDialogRef<AdicionarMembro, MembroEquipe>>(MatDialogRef);
  protected readonly dados = inject<DadosAdicionarMembro>(MAT_DIALOG_DATA);

  protected readonly pessoas = rxResource({
    stream: () => this.pessoasService.listarParaEquipe(),
  });
  protected readonly disponiveis = computed(() =>
    this.pessoas.hasValue()
      ? this.pessoas.value().filter(({ id }) => !this.dados.membros.includes(id))
      : [],
  );
  protected readonly podeEnviar = computed(
    () => this.pessoas.isLoading() || this.disponiveis().length > 0,
  );

  protected readonly papeis = PAPEIS_EQUIPE;
  protected readonly enviando = signal(false);
  protected readonly formulario = inject(NonNullableFormBuilder).group({
    usuarioId: ['', Validators.required],
    papel: ['' as PapelEquipe | '', Validators.required],
  });
  private readonly usuarioId = toSignal(this.formulario.controls.usuarioId.valueChanges);
  protected readonly escolhida = computed(
    () => this.disponiveis().find(({ id }) => id === this.usuarioId())?.nome ?? '',
  );

  protected enviar(): void {
    const { usuarioId, papel } = this.formulario.getRawValue();
    if (this.enviando()) return;
    if (!usuarioId || !papel) {
      focarPrimeiroErro(this.elemento);
      return;
    }
    const { equipe } = this.dados;
    this.enviando.set(true);
    this.equipes.adicionarMembro(equipe.id, { usuarioId, papel }).subscribe({
      next: (membro) => {
        this.notificacao.sucesso('Membro adicionado', {
          detalhe: `${membro.nome} já acessa a equipe ${equipe.nome}.`,
        });
        this.ref.close(membro);
      },
      error: (erro: unknown) => {
        this.enviando.set(false);
        const { status, detail } = lerProblema(erro);
        if (status === 409) {
          this.formulario.controls.usuarioId.setErrors({ servidor: detail });
        } else if (!mostrarErrosDaApi(this.formulario, erro)) return;
        focarPrimeiroErro(this.elemento);
      },
    });
  }
}
