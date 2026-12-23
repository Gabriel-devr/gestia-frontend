import { HttpClient, HttpErrorResponse, HttpEventType } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { api } from '@core/http/api';
import { tratarNaTela } from '@core/http/contexto';
import type { Documento, EnviarDocumento, Id, StatusDocumentoEditavel } from '@core/models';
import { FALHAS_DO_SERVIDOR } from '@shared/util/falhas';
import {
  defer,
  filter,
  map,
  type Observable,
  repeat,
  retry,
  takeWhile,
  tap,
  throwError,
  timer,
} from 'rxjs';

const INTERVALO_INDEXACAO = 5000;

export type AndamentoEnvio =
  { situacao: 'enviando'; percentual: number } | { situacao: 'concluido'; documento: Documento };

function emIndexacao({ statusIndexacao }: Documento): boolean {
  return statusIndexacao === 'Pendente' || statusIndexacao === 'Processando';
}

function ehFalhaDoServidor(erro: unknown): boolean {
  const falhas: readonly number[] = FALHAS_DO_SERVIDOR;
  return erro instanceof HttpErrorResponse && falhas.includes(erro.status);
}

@Injectable({ providedIn: 'root' })
export class DocumentosService {
  private readonly http = inject(HttpClient);

  listar(equipeId: Id): Observable<Documento[]> {
    return this.http.get<Documento[]>(this.url(equipeId), {
      context: tratarNaTela(...FALHAS_DO_SERVIDOR),
    });
  }

  /**
   * Lista e volta a consultar a cada 5 s, até não restar documento na fila de indexação. Depois
   * da primeira resposta, uma falha passageira não apaga a lista: só espera a próxima consulta.
   */
  acompanhar(equipeId: Id): Observable<Documento[]> {
    return defer(() => {
      let carregou = false;
      return this.listar(equipeId).pipe(
        tap(() => (carregou = true)),
        repeat({ delay: INTERVALO_INDEXACAO }),
        retry({
          delay: (erro: unknown) =>
            carregou && ehFalhaDoServidor(erro)
              ? timer(INTERVALO_INDEXACAO)
              : throwError(() => erro),
        }),
        takeWhile((documentos) => documentos.some(emIndexacao), true),
      );
    });
  }

  enviar(equipeId: Id, dados: EnviarDocumento): Observable<AndamentoEnvio> {
    return this.enviarArquivo(this.url(equipeId), dados);
  }

  substituir(equipeId: Id, documentoId: Id, dados: EnviarDocumento): Observable<AndamentoEnvio> {
    return this.enviarArquivo(`${this.url(equipeId)}/${documentoId}/substituir`, dados);
  }

  alterarStatus(
    equipeId: Id,
    documentoId: Id,
    status: StatusDocumentoEditavel,
  ): Observable<Documento> {
    return this.http.patch<Documento>(`${this.url(equipeId)}/${documentoId}/status`, { status });
  }

  private enviarArquivo(url: string, dados: EnviarDocumento): Observable<AndamentoEnvio> {
    const formulario = new FormData();
    formulario.set('arquivo', dados.arquivo);
    formulario.set('titulo', dados.titulo);
    formulario.set('tipo', dados.tipo);

    return this.http
      .post<Documento>(url, formulario, {
        observe: 'events',
        reportProgress: true,
        context: tratarNaTela(400, 409),
      })
      .pipe(
        map((evento): AndamentoEnvio | null => {
          if (evento.type === HttpEventType.UploadProgress) {
            const total = evento.total ?? dados.arquivo.size;
            const percentual = total ? Math.round((100 * evento.loaded) / total) : 0;
            return { situacao: 'enviando', percentual };
          }
          return evento.type === HttpEventType.Response && evento.body
            ? { situacao: 'concluido', documento: evento.body }
            : null;
        }),
        filter((andamento) => andamento !== null),
      );
  }

  private url(equipeId: Id): string {
    return api(`/equipes/${equipeId}/documentos`);
  }
}
