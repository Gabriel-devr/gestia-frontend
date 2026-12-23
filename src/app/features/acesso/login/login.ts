import { Component, ElementRef, inject, input, signal, viewChild } from '@angular/core';
import { FormGroupDirective, NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '@core/auth/auth.service';
import { lerProblema } from '@core/http/problema';
import { rotaInicial } from '@core/navegacao/rota-inicial';
import { APOS_ENTRAR } from '@core/navegacao/sem-permissao';
import { Alerta } from '@shared/ui/alerta/alerta';
import { Botao } from '@shared/ui/botao/botao';
import { Campo } from '@shared/ui/campo/campo';
import { Entrada } from '@shared/ui/campo/entrada';
import { focarPrimeiroErro } from '@shared/util/foco';
import { emailCompleto, preenchido } from '@shared/util/validadores';
import { MolduraAcesso } from '../moldura/moldura-acesso';

interface Recusa {
  tipo: 'erro' | 'aviso';
  titulo: string;
  detalhe: string;
}

/**
 * Entrada das empresas e, em `/plataforma/login`, a de quem opera a plataforma, que não cria conta
 * nem redefine a senha por aqui.
 */
@Component({
  selector: 'app-login',
  imports: [Alerta, Botao, Campo, Entrada, MolduraAcesso, ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly alerta = viewChild(Alerta);
  private readonly envio = viewChild.required(FormGroupDirective);

  /** Vem do `data` da rota. */
  readonly plataforma = input(false);
  /** Página a reabrir depois da entrada. Vem do endereço. */
  readonly voltar = input<string>();

  protected readonly enviando = signal(false);
  protected readonly recusa = signal<Recusa | null>(null);
  protected readonly formulario = inject(NonNullableFormBuilder).group({
    email: ['', emailCompleto],
    senha: ['', preenchido('Digite a sua senha.')],
  });

  protected enviar(): void {
    if (this.enviando()) return;
    if (this.formulario.invalid) {
      focarPrimeiroErro(this.elemento);
      return;
    }
    const { email, senha } = this.formulario.getRawValue();
    this.enviando.set(true);
    this.auth.entrar({ email: email.trim(), senha }).subscribe({
      next: () =>
        void this.router.navigateByUrl(this.destino(), { replaceUrl: true, info: APOS_ENTRAR }),
      error: (erro: unknown) => {
        this.enviando.set(false);
        this.recusar(erro);
      },
    });
  }

  /** O endereço é escrito por qualquer um: só vale um caminho deste site. */
  private destino(): string {
    const voltar = this.voltar();
    return voltar && /^\/(?![/\\])/.test(voltar) ? voltar : rotaInicial(this.auth);
  }

  private recusar(erro: unknown): void {
    const { status, codigo, detail, title } = lerProblema(erro);
    // As falhas do servidor já aparecem no toast.
    if (![400, 401, 403].includes(status)) return;

    if (codigo === 'empresa_suspensa') {
      this.recusa.set({
        tipo: 'aviso',
        titulo: 'O acesso da sua empresa está suspenso',
        detalhe: 'Os dados estão guardados. Peça ao admin da empresa para falar com o suporte.',
      });
    } else if (codigo === 'usuario_inativo') {
      this.recusa.set({
        tipo: 'aviso',
        titulo: 'Sua conta está desativada',
        detalhe: 'Peça ao admin da empresa para reativar o seu acesso.',
      });
    } else if (status === 401) {
      this.recusa.set({
        tipo: 'erro',
        titulo: 'E-mail ou senha incorretos',
        detalhe: 'Confira os dois e tente de novo.',
      });
    } else {
      this.recusa.set({ tipo: 'erro', titulo: title, detalhe: detail ?? '' });
    }
    requestAnimationFrame(() => {
      this.alerta()?.focar();
      // Limpa a senha e volta ao estado de não enviado, para ela não aparecer como outro erro. Vem
      // depois do foco, porque sair do campo o marcaria de novo.
      this.envio().resetForm({ email: this.formulario.getRawValue().email });
    });
  }
}
