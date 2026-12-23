import { inject, type Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';

/** Endereço da tela aberta, sem os parâmetros de busca. */
export function caminhoAtual(): Signal<string> {
  const router = inject(Router);
  const semBusca = (url: string) => url.split(/[?#]/)[0] ?? '';
  return toSignal(
    router.events.pipe(
      filter((evento) => evento instanceof NavigationEnd),
      map((evento) => semBusca(evento.urlAfterRedirects)),
    ),
    { initialValue: semBusca(router.url) },
  );
}
