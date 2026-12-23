import { Component, ElementRef, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSelectModule } from '@angular/material/select';
import { AuthService } from '@core/auth/auth.service';
import { lerProblema } from '@core/http/problema';
import { type Id, PAPEIS_EQUIPE, type PapelEquipe, type UsuarioDaEmpresa } from '@core/models';
import { NotificacaoService } from '@core/notificacoes/notificacao.service';
import { PessoasService } from '@shared/data-access/pessoas.service';
import { Alerta } from '@shared/ui/alerta/alerta';
import { Botao } from '@shared/ui/botao/botao';
import { Campo } from '@shared/ui/campo/campo';
import { Entrada } from '@shared/ui/campo/entrada';
import { Selecao } from '@shared/ui/campo/selecao';
import { Dialogo } from '@shared/ui/dialogo/dialogo';
import { focarPrimeiroErro } from '@shared/util/foco';
import { emailCompleto, mostrarErrosDaApi, preenchido, senhaForte } from '@shared/util/validadores';

export interface DadosCadastrarMembro {
  /** Equipe já escolhida, quando o diálogo é aberto de dentro dela. */
  equipeId?: Id;
}

/** Cria a conta de uma pessoa já com equipe, papel e senha. Abra por `DialogosDeEquipe`. */
@Component({
  selector: 'app-cadastrar-membro',
  imports: [Alerta, Botao, Campo, Dialogo, Entrada, MatSelectModule, ReactiveFormsModule, Selecao],
  templateUrl: './cadastrar-membro.html',
  styleUrl: './cadastrar-membro.scss',
})
export class CadastrarMembro {
  private readonly pessoas = inject(PessoasService);
  private readonly notificacao = inject(NotificacaoService);
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly ref = inject<MatDialogRef<CadastrarMembro, UsuarioDaEmpresa>>(MatDialogRef);
  private readonly dados = inject<DadosCadastrarMembro | null>(MAT_DIALOG_DATA);

  /** O Admin alcança todas as equipes, sem papel nelas; o Diretor, só as que dirige. */
  protected readonly equipes = inject(AuthService)
    .equipes()
    .filter(({ papel }) => papel !== 'Colaborador');
  protected readonly papeis = PAPEIS_EQUIPE;
  protected readonly enviando = signal(false);

  protected readonly formulario = inject(NonNullableFormBuilder).group({
    nome: ['', preenchido('Escreva o nome da pessoa.')],
    email: ['', emailCompleto],
    equipeId: [this.equipeInicial(), Validators.required],
    papel: ['' as PapelEquipe | '', Validators.required],
    senha: ['', senhaForte],
  });

  protected enviar(): void {
    const { nome, email, equipeId, papel, senha } = this.formulario.getRawValue();
    if (this.enviando()) return;
    if (this.formulario.invalid || !papel) {
      focarPrimeiroErro(this.elemento);
      return;
    }
    this.enviando.set(true);
    this.pessoas
      .cadastrar({ nome: nome.trim(), email: email.trim(), equipeId, papel, senha })
      .subscribe({
        next: (usuario) => {
          this.notificacao.sucesso('Membro cadastrado', {
            detalhe: `${usuario.nome} já pode entrar com o e-mail e a senha inicial. Repasse a senha: nenhum e-mail foi enviado.`,
          });
          this.ref.close(usuario);
        },
        error: (erro: unknown) => {
          this.enviando.set(false);
          this.recusar(erro);
        },
      });
  }

  private recusar(erro: unknown): void {
    if (lerProblema(erro).codigo === 'email_cadastrado') {
      this.formulario.controls.email.setErrors({
        servidor: 'Este e-mail já está em uso. Use outro ou procure a pessoa na lista.',
      });
    } else if (!mostrarErrosDaApi(this.formulario, erro)) return;
    focarPrimeiroErro(this.elemento);
  }

  /** Com uma equipe só, não há o que escolher. */
  private equipeInicial(): Id {
    const [primeira, ...outras] = this.equipes;
    return this.dados?.equipeId ?? (outras.length ? '' : (primeira?.equipeId ?? ''));
  }
}
