import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '@core/auth/auth.service';
import { Botao } from '@shared/ui/botao/botao';
import { EstadoErro } from '@shared/ui/estados/estado-erro';

@Component({
  selector: 'app-nao-encontrada',
  imports: [Botao, EstadoErro, RouterLink],
  template: `
    <h1 class="so-leitor">Página não encontrada</h1>
    <app-estado-erro
      titulo="Esta página não existe"
      descricao="O endereço pode ter mudado ou estar incompleto. Confira o link ou volte para o início."
    >
      <a appBotao variante="secundario" routerLink="/">
        {{ entrou() ? 'Ir para o início' : 'Entrar' }}
      </a>
    </app-estado-erro>
  `,
  styleUrl: './pagina.scss',
  host: { '[class.avulsa]': '!entrou()', '[attr.role]': "entrou() ? null : 'main'" },
})
export class NaoEncontrada {
  protected readonly entrou = inject(AuthService).token;
}
