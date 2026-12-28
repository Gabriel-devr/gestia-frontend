import {
  type HttpEvent,
  HttpErrorResponse,
  type HttpInterceptorFn,
  HttpRequest,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '@core/auth/auth.service';
import { catchError, last, type Observable, switchMap, throwError } from 'rxjs';
import { api, ehDaApi } from './api';

/**
 * O token de acesso dura poucos minutos. No 401, pede outro e repete o pedido uma vez, sem a pessoa
 * notar. Se a sessão acabou, o 401 segue para o interceptor de erros, que leva ao login.
 *
 * Vem antes do `jwtInterceptor`, que põe o token novo na repetição.
 */
export const renovacaoInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const sessao = auth.sessao;
  if (!auth.token() || !ehDaApi(req.url) || req.url.startsWith(api('/auth/'))) return next(req);

  const enviar = (pedido: HttpRequest<unknown>): Observable<HttpEvent<unknown>> => {
    const token = auth.token();
    return next(pedido).pipe(
      catchError((erro: unknown) => {
        const venceu = erro instanceof HttpErrorResponse && erro.status === 401;
        if (!venceu || auth.sessao !== sessao) return throwError(() => erro);
        // Outro pedido pode ter renovado enquanto este não voltava.
        if (auth.token() !== token) return next(pedido);
        return auth.renovar().pipe(
          catchError((falha: unknown) =>
            throwError(() =>
              falha instanceof HttpErrorResponse && falha.status === 401 ? erro : falha,
            ),
          ),
          switchMap(() => next(pedido)),
        );
      }),
    );
  };

  if (!(req.body instanceof FormData)) return enviar(req);
  // O servidor recusa o token vencido antes de ler o arquivo e corta a conexão: o navegador vê falha
  // de rede, e não o 401. Um pedido pequeno antes confere a sessão e renova o token, se preciso.
  return enviar(new HttpRequest('GET', api('/me'))).pipe(
    last(),
    switchMap(() => enviar(req)),
  );
};
