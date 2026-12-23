import {
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Botao } from '@shared/ui/botao/botao';
import { Campo } from '@shared/ui/campo/campo';
import { Entrada } from '@shared/ui/campo/entrada';
import { focarPrimeiroErro } from '@shared/util/foco';
import { emailCompleto } from '@shared/util/validadores';
import { AcessoService } from '../data-access/acesso.service';
import { MolduraAcesso } from '../moldura/moldura-acesso';

const ESPERA_PARA_REENVIAR = 60;

/** Pede o link de nova senha. A resposta é a mesma quando não há conta com o e-mail. */
@Component({
  selector: 'app-esqueci-senha',
  imports: [Botao, Campo, Entrada, MolduraAcesso, ReactiveFormsModule, RouterLink],
  templateUrl: './esqueci-senha.html',
  styleUrl: './esqueci-senha.scss',
})
export class EsqueciSenha {
  private readonly acesso = inject(AcessoService);
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly tituloEnviado = viewChild<ElementRef<HTMLElement>>('tituloEnviado');
  private relogio?: ReturnType<typeof setInterval>;

  protected readonly enviando = signal(false);
  protected readonly enviadoPara = signal<string | null>(null);
  private readonly restante = signal(0);
  protected readonly podeReenviar = computed(() => this.restante() === 0);
  protected readonly espera = computed(() => {
    const segundos = this.restante();
    if (segundos === 0) return '';
    return ` em ${segundos} ${segundos === 1 ? 'segundo' : 'segundos'}`;
  });

  protected readonly formulario = inject(NonNullableFormBuilder).group({
    email: ['', emailCompleto],
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => clearInterval(this.relogio));
  }

  protected enviar(): void {
    if (this.enviando()) return;
    if (this.formulario.invalid) {
      focarPrimeiroErro(this.elemento);
      return;
    }
    const email = this.formulario.getRawValue().email.trim();
    this.enviando.set(true);
    this.acesso.pedirNovaSenha(email).subscribe({
      next: () => {
        this.enviando.set(false);
        this.enviadoPara.set(email);
        this.contar();
        requestAnimationFrame(() => this.tituloEnviado()?.nativeElement.focus());
      },
      error: () => this.enviando.set(false),
    });
  }

  protected usarOutro(): void {
    clearInterval(this.relogio);
    this.enviadoPara.set(null);
    this.formulario.reset();
    requestAnimationFrame(() => this.elemento.querySelector('input')?.focus());
  }

  /** Conta pelo relógio: numa aba em segundo plano o intervalo atrasa. */
  private contar(): void {
    clearInterval(this.relogio);
    const fim = Date.now() + ESPERA_PARA_REENVIAR * 1000;
    this.restante.set(ESPERA_PARA_REENVIAR);
    this.relogio = setInterval(() => {
      this.restante.set(Math.max(0, Math.ceil((fim - Date.now()) / 1000)));
      if (this.restante() === 0) clearInterval(this.relogio);
    }, 1000);
  }
}
