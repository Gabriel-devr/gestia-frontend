import { HttpErrorResponse, type HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '@core/auth/auth.service';
import { paraLogin } from '@core/navegacao/para-login';
import { NotificacaoService } from '@core/notificacoes/notificacao.service';
import { catchError, throwError } from 'rxjs';
import { ehDaApi } from './api';
import { STATUS_TRATADOS_NA_TELA } from './contexto';
import { mensagemDoErro } from './problema';

/** 401 leva ao login, 403 à tela sem permissão e os demais viram toast. O erro segue para quem chamou. */
export const erroInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const notificacao = inject(NotificacaoService);
  const tokenDoEnvio = auth.token();

  return next(req).pipe(
    catchError((erro: unknown) => {
      const tratadoNaTela =
        erro instanceof HttpErrorResponse &&
        req.context.get(STATUS_TRATADOS_NA_TELA).includes(erro.status);

      if (erro instanceof HttpErrorResponse && ehDaApi(req.url) && !tratadoNaTela) {
        if (erro.status === 401) {
          // Uma resposta atrasada da sessão anterior não pode derrubar a atual.
          if (auth.token() === tokenDoEnvio) {
            auth.sair();
            const destino = router.currentNavigation()?.extractedUrl.toString() ?? router.url;
            void router.navigateByUrl(paraLogin(router, destino));
          }
        } else if (erro.status === 403) {
          void router.navigate(['/sem-permissao']);
        } else {
          notificacao.erro(mensagemDoErro(erro));
        }
      }
      return throwError(() => erro);
    }),
  );
};
