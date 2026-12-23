import { Component, computed, ElementRef, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import {
  type AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  type ValidationErrors,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSelectModule } from '@angular/material/select';
import { lerProblema } from '@core/http/problema';
import type { Acao, DataSemHora, Id } from '@core/models';
import { Alerta } from '@shared/ui/alerta/alerta';
import { Botao } from '@shared/ui/botao/botao';
import { Campo } from '@shared/ui/campo/campo';
import { Entrada } from '@shared/ui/campo/entrada';
import { Selecao } from '@shared/ui/campo/selecao';
import { Dialogo } from '@shared/ui/dialogo/dialogo';
import { hoje } from '@shared/util/datas';
import { focarPrimeiroErro } from '@shared/util/foco';
import { porNome } from '@shared/util/texto';
import { mostrarErrosDaApi, preenchido } from '@shared/util/validadores';
import { forkJoin, map, tap } from 'rxjs';
import { AcoesService } from '../data-access/acoes.service';

export interface DadosCriarAcao {
  equipeId: Id;
  /** Já vem escolhida quando a pessoa parte da decisão. */
  decisaoId?: Id | undefined;
}

/** Aceita de hoje em diante. Uma data incompleta chega vazia do navegador e cai no mesmo erro. */
export function aPartirDeHoje({ value }: AbstractControl<DataSemHora>): ValidationErrors | null {
  return value && value >= hoje() ? null : { prazo: 'Use uma data a partir de hoje.' };
}

/** Formulário de uma ação nova, ligada a uma decisão aprovada ou avulsa. Fecha com a ação criada. */
@Component({
  selector: 'app-criar-acao',
  imports: [Alerta, Botao, Campo, Dialogo, Entrada, MatSelectModule, ReactiveFormsModule, Selecao],
  templateUrl: './criar-acao.html',
  styles: `
    form {
      display: grid;
      gap: 20px;
    }

    .lado-a-lado {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px;
      align-items: start;
    }
  `,
})
export class CriarAcao {
  private readonly service = inject(AcoesService);
  private readonly dados = inject<DadosCriarAcao>(MAT_DIALOG_DATA);
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly ref = inject<MatDialogRef<CriarAcao, Acao>>(MatDialogRef);

  protected readonly opcoes = rxResource({
    stream: () =>
      forkJoin({
        pessoas: this.service
          .responsaveis(this.dados.equipeId)
          .pipe(map((membros) => membros.filter(({ ativo }) => ativo).sort(porNome))),
        decisoes: this.service.decisoesAprovadas(this.dados.equipeId),
      }).pipe(
        // O endereço pode trazer uma decisão que não é desta equipe ou ainda não foi aprovada.
        tap(({ decisoes }) => {
          const { decisaoId } = this.form.controls;
          if (!decisoes.some(({ id }) => id === decisaoId.value)) decisaoId.setValue('');
        }),
      ),
  });
  protected readonly pessoas = computed(() =>
    this.opcoes.hasValue() ? this.opcoes.value().pessoas : [],
  );
  protected readonly decisoes = computed(() =>
    this.opcoes.hasValue() ? this.opcoes.value().decisoes : [],
  );

  protected readonly hoje = hoje();
  protected readonly form = inject(NonNullableFormBuilder).group({
    decisaoId: this.dados.decisaoId ?? '',
    titulo: ['', preenchido('Escreva o que precisa ser feito.')],
    descricao: '',
    responsavelId: ['', Validators.required],
    prazo: ['', aPartirDeHoje],
  });
  protected readonly enviando = signal(false);
  protected readonly erroGeral = signal<string | null>(null);

  protected enviar(): void {
    if (this.enviando()) return;
    this.erroGeral.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      focarPrimeiroErro(this.elemento);
      return;
    }

    const { decisaoId, titulo, descricao, ...resto } = this.form.getRawValue();
    this.enviando.set(true);
    this.service
      .criar(this.dados.equipeId, {
        ...resto,
        titulo: titulo.trim(),
        descricao: descricao.trim(),
        ...(decisaoId ? { decisaoId } : {}),
      })
      .subscribe({
        next: (acao) => this.ref.close(acao),
        error: (erro: unknown) => {
          this.enviando.set(false);
          const { status, detail, title } = lerProblema(erro);
          // Os outros erros já apareceram num toast.
          if (status !== 400) return;
          if (mostrarErrosDaApi(this.form, erro)) focarPrimeiroErro(this.elemento);
          else this.erroGeral.set(detail ?? title);
        },
      });
  }
}
