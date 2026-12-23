import {
  afterNextRender,
  Component,
  ElementRef,
  inject,
  Injector,
  signal,
  viewChild,
} from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { lerProblema, mensagemDoErro } from '@core/http/problema';
import type { PessoaDaEmpresa } from '@core/models';
import { NotificacaoService } from '@core/notificacoes/notificacao.service';
import { PessoasService } from '@shared/data-access/pessoas.service';
import { Alerta } from '@shared/ui/alerta/alerta';
import { Botao } from '@shared/ui/botao/botao';
import { Campo } from '@shared/ui/campo/campo';
import { Entrada } from '@shared/ui/campo/entrada';
import { Dialogo } from '@shared/ui/dialogo/dialogo';
import { CelulaPessoa } from '@shared/ui/tabela/celula-pessoa';
import { focarPrimeiroErro } from '@shared/util/foco';
import { mostrarErrosDaApi, senhaForte } from '@shared/util/validadores';

/** Troca a senha de outra pessoa, que a esqueceu. Abra por `DialogosDeEquipe`. */
@Component({
  selector: 'app-redefinir-senha-de-membro',
  imports: [Alerta, Botao, Campo, CelulaPessoa, Dialogo, Entrada, ReactiveFormsModule],
  template: `
    <app-dialogo
      titulo="Redefinir senha"
      detalhe="A senha atual deixa de funcionar assim que você confirmar."
      [ocupado]="enviando()"
    >
      <form id="redefinir-senha" [formGroup]="formulario" (ngSubmit)="enviar()">
        @if (recusa(); as motivo) {
          <app-alerta titulo="A senha não foi redefinida">{{ motivo }}</app-alerta>
        }
        <app-celula-pessoa [nome]="pessoa.nome" [email]="pessoa.email" />
        <app-campo
          rotulo="Nova senha"
          ajuda="Pelo menos 8 caracteres, com letras e números. Passe a senha à pessoa."
        >
          <input
            appEntrada
            type="password"
            formControlName="novaSenha"
            autocomplete="new-password"
          />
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
          form="redefinir-senha"
          rotuloCarregando="Redefinindo…"
          [carregando]="enviando()"
        >
          Redefinir senha
        </button>
      </ng-container>
    </app-dialogo>
  `,
  styles: `
    @use 'app/shared/equipes/formulario' as f;

    form {
      @include f.campos;
    }
  `,
})
export class RedefinirSenhaDeMembro {
  private readonly pessoas = inject(PessoasService);
  private readonly notificacao = inject(NotificacaoService);
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  private readonly alerta = viewChild(Alerta);
  protected readonly ref = inject<MatDialogRef<RedefinirSenhaDeMembro, boolean>>(MatDialogRef);
  protected readonly pessoa = inject<PessoaDaEmpresa>(MAT_DIALOG_DATA);

  protected readonly enviando = signal(false);
  /** Motivo da API que não é de um campo, como não poder redefinir a senha desta pessoa. */
  protected readonly recusa = signal<string | null>(null);
  protected readonly formulario = inject(NonNullableFormBuilder).group({
    novaSenha: ['', senhaForte],
  });

  protected enviar(): void {
    if (this.enviando()) return;
    if (this.formulario.invalid) {
      focarPrimeiroErro(this.elemento);
      return;
    }
    this.enviando.set(true);
    this.recusa.set(null);
    const { novaSenha } = this.formulario.getRawValue();
    this.pessoas.redefinirSenha(this.pessoa.id, novaSenha).subscribe({
      next: () => {
        this.notificacao.sucesso('Senha redefinida', {
          detalhe: `Repasse a nova senha a ${this.pessoa.nome}: nenhum e-mail foi enviado.`,
        });
        this.ref.close(true);
      },
      error: (erro: unknown) => {
        this.enviando.set(false);
        if (mostrarErrosDaApi(this.formulario, erro)) {
          focarPrimeiroErro(this.elemento);
        } else if ([400, 403, 409].includes(lerProblema(erro).status)) {
          this.recusa.set(mensagemDoErro(erro));
          afterNextRender(() => this.alerta()?.focar(), { injector: this.injector });
        }
      },
    });
  }
}
