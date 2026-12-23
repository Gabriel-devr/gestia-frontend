import { Component, computed, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  NavigationCancel,
  NavigationCancellationCode,
  NavigationEnd,
  NavigationError,
  Router,
  RouterOutlet,
} from '@angular/router';
import { AuthService } from '@core/auth/auth.service';
import { NotificacaoService } from '@core/notificacoes/notificacao.service';
import { ShellCarregando } from '@layout/shell/shell-carregando';
import { filter, map, take } from 'rxjs';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ShellCarregando],
  template: `
    @if (abrindo()) {
      <app-shell-carregando />
    }
    <router-outlet />
  `,
})
export class App {
  private readonly auth = inject(AuthService);

  private readonly primeiraTelaPronta = toSignal(
    inject(Router).events.pipe(
      filter(
        (evento) =>
          evento instanceof NavigationEnd ||
          evento instanceof NavigationError ||
          // Um redirecionamento também cancela, mas a navegação continua em seguida.
          (evento instanceof NavigationCancel &&
            evento.code !== NavigationCancellationCode.Redirect),
      ),
      take(1),
      map(() => true),
    ),
    { initialValue: false },
  );

  /** Só quem já tem sessão vê a moldura; para os outros, a primeira tela é a de login. */
  protected readonly abrindo = computed(() => !this.primeiraTelaPronta() && !!this.auth.token());

  constructor() {
    const notificacao = inject(NotificacaoService);
    effect(() => {
      if (this.primeiraTelaPronta()) notificacao.preparar();
    });
  }
}
