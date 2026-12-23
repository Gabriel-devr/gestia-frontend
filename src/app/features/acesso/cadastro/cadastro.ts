import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { lerProblema } from '@core/http/problema';
import { NotificacaoService } from '@core/notificacoes/notificacao.service';
import { Alerta } from '@shared/ui/alerta/alerta';
import { Botao } from '@shared/ui/botao/botao';
import { Campo } from '@shared/ui/campo/campo';
import { Entrada } from '@shared/ui/campo/entrada';
import { focarPrimeiroErro } from '@shared/util/foco';
import { emailCompleto, preenchido } from '@shared/util/validadores';
import { MascaraCnpj } from '../cnpj';
import { AcessoService } from '../data-access/acesso.service';
import { MolduraAcesso } from '../moldura/moldura-acesso';
import { cnpjCompleto, senhaNova } from '../validadores';

@Component({
  selector: 'app-cadastro',
  imports: [
    Alerta,
    Botao,
    Campo,
    Entrada,
    MascaraCnpj,
    MolduraAcesso,
    ReactiveFormsModule,
    RouterLink,
  ],
  templateUrl: './cadastro.html',
  styleUrl: './cadastro.scss',
})
export class Cadastro {
  private readonly acesso = inject(AcessoService);
  private readonly notificacao = inject(NotificacaoService);
  private readonly router = inject(Router);
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly alerta = viewChild(Alerta);

  protected readonly enviando = signal(false);
  protected readonly cnpjEmUso = signal(false);
  protected readonly formulario = this.fb.group({
    empresa: this.fb.group({
      nome: ['', preenchido('Digite o nome da empresa.')],
      cnpj: ['', cnpjCompleto],
    }),
    admin: this.fb.group({
      nome: ['', preenchido('Digite o seu nome.')],
      email: ['', emailCompleto],
      senha: ['', senhaNova],
    }),
  });

  protected enviar(): void {
    if (this.enviando()) return;
    if (this.formulario.invalid) {
      focarPrimeiroErro(this.elemento);
      return;
    }
    const { empresa, admin } = this.formulario.getRawValue();
    this.enviando.set(true);
    this.cnpjEmUso.set(false);
    this.acesso
      .cadastrarEmpresa({
        empresa: { ...empresa, nome: empresa.nome.trim() },
        admin: { ...admin, nome: admin.nome.trim(), email: admin.email.trim() },
      })
      .subscribe({
        next: () => {
          void this.router.navigateByUrl('/empresa/boas-vindas', { replaceUrl: true }).then(() => {
            this.notificacao.sucesso('Conta criada', { detalhe: 'Você entrou como admin.' });
          });
        },
        error: (erro: unknown) => {
          this.enviando.set(false);
          this.recusar(erro);
        },
      });
  }

  private recusar(erro: unknown): void {
    const { status, codigo, errors } = lerProblema(erro);
    if (codigo === 'cnpj_cadastrado') {
      this.cnpjEmUso.set(true);
      this.marcar('empresa.cnpj', 'Este CNPJ já tem conta. Confira o número.');
      requestAnimationFrame(() => this.alerta()?.focar());
      return;
    }
    if (codigo === 'email_cadastrado') {
      this.marcar('admin.email', 'Este e-mail já tem conta. Use outro ou entre com ele.');
    } else if (status === 400) {
      for (const [campo, [mensagem]] of Object.entries(errors ?? {})) {
        if (mensagem) this.marcar(campo, mensagem);
      }
    }
    focarPrimeiroErro(this.elemento);
  }

  /** O erro do servidor some sozinho quando a pessoa muda o campo. */
  private marcar(campo: string, mensagem: string): void {
    this.formulario.get(campo)?.setErrors({ servidor: mensagem });
  }
}
