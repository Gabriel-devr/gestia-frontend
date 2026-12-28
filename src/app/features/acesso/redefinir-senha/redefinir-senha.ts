import {
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, type ValidatorFn } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '@core/auth/auth.service';
import { lerProblema } from '@core/http/problema';
import { Botao } from '@shared/ui/botao/botao';
import { Campo } from '@shared/ui/campo/campo';
import { Entrada } from '@shared/ui/campo/entrada';
import { focarPrimeiroErro } from '@shared/util/foco';
import { AcessoService } from '../data-access/acesso.service';
import { MolduraAcesso } from '../moldura/moldura-acesso';
import { senhaNova } from '../validadores';

const igualANova: ValidatorFn = (controle) =>
  controle.value && controle.value === controle.parent?.get('novaSenha')?.value
    ? null
    : { diferente: 'As duas senhas estão diferentes. Digite a mesma nas duas.' };

/** Aberta pelo link do e-mail, que traz o token. */
@Component({
  selector: 'app-redefinir-senha',
  imports: [Botao, Campo, Entrada, MolduraAcesso, ReactiveFormsModule, RouterLink],
  templateUrl: './redefinir-senha.html',
  styleUrl: './redefinir-senha.scss',
})
export class RedefinirSenha {
  private readonly acesso = inject(AcessoService);
  private readonly auth = inject(AuthService);
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly tituloFinal = viewChild<ElementRef<HTMLElement>>('tituloFinal');

  readonly token = input<string>();

  protected readonly enviando = signal(false);
  private readonly recusado = signal(false);
  private readonly salva = signal(false);
  protected readonly situacao = computed(() => {
    if (this.salva()) return 'salva';
    return this.recusado() || !this.token() ? 'expirado' : 'formulario';
  });

  protected readonly formulario = inject(NonNullableFormBuilder).group({
    novaSenha: ['', senhaNova],
    repetida: ['', igualANova],
  });

  constructor() {
    const { novaSenha, repetida } = this.formulario.controls;
    novaSenha.valueChanges.subscribe(() => repetida.updateValueAndValidity());
    effect(() => this.tituloFinal()?.nativeElement.focus());
  }

  protected enviar(): void {
    const token = this.token();
    if (this.enviando() || !token) return;
    if (this.formulario.invalid) {
      focarPrimeiroErro(this.elemento);
      return;
    }
    this.enviando.set(true);
    const { novaSenha } = this.formulario.getRawValue();
    this.acesso.redefinirSenha({ token, novaSenha }).subscribe({
      next: () => {
        // O link pode ter sido aberto com outra sessão ativa; a próxima entrada é com a senha nova.
        this.auth.encerrar();
        this.salva.set(true);
      },
      error: (erro: unknown) => {
        this.enviando.set(false);
        const { status, errors } = lerProblema(erro);
        if (status !== 400) return;
        const [mensagem] = errors?.['novaSenha'] ?? [];
        if (mensagem) {
          this.formulario.controls.novaSenha.setErrors({ servidor: mensagem });
          focarPrimeiroErro(this.elemento);
        } else {
          this.recusado.set(true);
        }
      },
    });
  }
}
