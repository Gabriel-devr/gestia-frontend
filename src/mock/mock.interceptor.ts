import {
  type HttpEvent,
  HttpErrorResponse,
  HttpEventType,
  type HttpHandler,
  type HttpInterceptor,
  type HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { inject, Injectable, InjectionToken } from '@angular/core';
import { api, ehDaApi } from '@core/http/api';
import { concat, defer, map, type Observable, of, timer } from 'rxjs';
import { ErroMock } from './servidor/erros';
import { ServidorMock } from './servidor/servidor';

export const ATRASO_MOCK = new InjectionToken<number>('Atraso de cada resposta, em ms', {
  providedIn: 'root',
  factory: () => 400,
});

const ETAPAS_ENVIO = [0.2, 0.45, 0.7, 0.9, 1];

/** Último da fila de interceptors: responde o que iria à API e deixa o resto seguir para a rede. */
@Injectable()
export class MockInterceptor implements HttpInterceptor {
  private readonly servidor = inject(ServidorMock);
  private readonly atraso = inject(ATRASO_MOCK);

  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    if (!ehDaApi(req.url)) return next.handle(req);
    const resposta = defer(() => timer(this.atraso)).pipe(map(() => this.responder(req)));
    const enviaArquivo = req.reportProgress && req.body instanceof FormData;
    return enviaArquivo ? concat(this.progresso(req.body), resposta) : resposta;
  }

  private responder(req: HttpRequest<unknown>): HttpResponse<unknown> {
    try {
      const { status, corpo } = this.servidor.atender({
        metodo: req.method,
        caminho: req.url.slice(api('/').length - 1),
        busca: req.params,
        corpo: req.body,
        autorizacao: req.headers.get('Authorization'),
      });
      return new HttpResponse({ status, body: corpo, url: req.url });
    } catch (erro) {
      if (!(erro instanceof ErroMock)) console.error('[mock] Falha inesperada', erro);
      const problema =
        erro instanceof ErroMock ? erro.problema : { status: 500, title: 'Erro interno' };
      throw new HttpErrorResponse({ status: problema.status, error: problema, url: req.url });
    }
  }

  private progresso(formulario: FormData): Observable<HttpEvent<unknown>> {
    const arquivo = formulario.get('arquivo');
    const total = arquivo instanceof File ? arquivo.size : 0;
    const etapas = ETAPAS_ENVIO.map((parte) =>
      defer(() => timer(this.atraso / 2)).pipe(
        map((): HttpEvent<unknown> => ({
          type: HttpEventType.UploadProgress,
          loaded: Math.round(total * parte),
          total,
        })),
      ),
    );
    return concat(of<HttpEvent<unknown>>({ type: HttpEventType.Sent }), ...etapas);
  }
}
