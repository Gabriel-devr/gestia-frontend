import { HttpErrorResponse, type HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '@core/auth/auth.service';
import { paraLogin } from '@core/navegacao/para-login';
import { RELER_SESSAO } from '@core/navegacao/sem-permissao';
import { NotificacaoService } from '@core/notificacoes/notificacao.service';
import { catchError, NEVER, of, switchMap, throwError } from 'rxjs';
import { ehDaApi } from './api';
import { STATUS_TRATADOS_NA_TELA } from './contexto';
import { mensagemDoErro } from './problema';

/**
 * 401 leva ao login, 403 à tela sem permissão e os demais viram toast. O erro segue para quem
 * chamou.
 *
 * O que chega depois de a pessoa sair ou trocar de conta é descartado: o pedido vai até o fim no
 * servidor, mas nenhuma tela, navegação ou aviso da sessão anterior reage a ele.
 */
export const erroInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const notificacao = inject(NotificacaoService);
  const sessao = auth.sessao;
  const passou = () => ehDaApi(req.url) && auth.sessao !== sessao;

  return next(req).pipe(
    switchMap((evento) => (passou() ? NEVER : of(evento))),
    catchError((erro: unknown) => {
      if (passou()) return NEVER;
      const tratadoNaTela =
        erro instanceof HttpErrorResponse &&
        req.context.get(STATUS_TRATADOS_NA_TELA).includes(erro.status);

      if (erro instanceof HttpErrorResponse && ehDaApi(req.url) && !tratadoNaTela) {
        const destino = router.currentNavigation()?.extractedUrl.toString() ?? router.url;
        if (erro.status === 401) {
          auth.sair();
          void router.navigateByUrl(paraLogin(router, destino));
        } else if (erro.status === 403) {
          // Uma tela com vários pedidos recusados vai para lá uma vez só.
          if (!destino.startsWith('/sem-permissao')) {
            void router.navigate(['/sem-permissao'], { state: { [RELER_SESSAO]: true } });
          }
        } else {
          notificacao.erro(mensagemDoErro(erro));
        }
      }
      return throwError(() => erro);
    }),
  );
};
