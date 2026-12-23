import { Component, input } from '@angular/core';
import { IlustracaoCadastro, IlustracaoLogin } from './ilustracoes';

/** Formulário à esquerda e ilustração à direita, em todas as telas de quem ainda não entrou. */
@Component({
  selector: 'app-moldura-acesso',
  imports: [IlustracaoCadastro, IlustracaoLogin],
  template: `
    <div class="coluna">
      <header>Gestia</header>
      <main><ng-content /></main>
      <footer>
        Precisa de ajuda? <a href="mailto:suporte@gestia.com.br">suporte&#64;gestia.com.br</a>
      </footer>
    </div>
    <div class="ilustracao">
      @if (cena() === 'cadastro') {
        <app-ilustracao-cadastro />
      } @else {
        <app-ilustracao-login />
      }
    </div>
  `,
  styleUrl: './moldura-acesso.scss',
  host: { '[class]': 'cena()' },
})
export class MolduraAcesso {
  readonly cena = input<'login' | 'cadastro'>('login');
}
