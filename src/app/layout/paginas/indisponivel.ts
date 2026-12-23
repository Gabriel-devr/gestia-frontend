import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Botao } from '@shared/ui/botao/botao';
import { EstadoErro } from '@shared/ui/estados/estado-erro';

/** Os dados da pessoa não carregaram. Sem saber o papel dela, não há menu para mostrar. */
@Component({
  selector: 'app-indisponivel',
  imports: [Botao, EstadoErro, RouterLink],
  template: `
    <main>
      <h1 class="so-leitor">Serviço indisponível</h1>
      <app-estado-erro
        titulo="Não foi possível abrir a Gestia"
        descricao="O servidor não respondeu. Sua sessão continua aberta. Tente de novo em instantes."
      >
        <a appBotao variante="secundario" routerLink="/">Tentar de novo</a>
      </app-estado-erro>
    </main>
  `,
  styleUrl: './pagina.scss',
  host: { class: 'avulsa' },
})
export class Indisponivel {}
