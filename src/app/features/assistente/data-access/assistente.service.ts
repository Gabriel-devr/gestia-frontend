import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { api } from '@core/http/api';
import { tratarNaTela } from '@core/http/contexto';
import type { Consulta, Documento, Id, Perguntar } from '@core/models';
import { FALHAS_DO_SERVIDOR } from '@shared/util/falhas';
import { map, type Observable } from 'rxjs';

/** A tela explica as falhas do servidor no lugar do conteúdo que não chegou. */
@Injectable({ providedIn: 'root' })
export class AssistenteService {
  private readonly http = inject(HttpClient);

  /** Sem evidência nos documentos, a resposta vem com `encontrouEvidencia` falso. */
  perguntar(equipeId: Id, dados: Perguntar): Observable<Consulta> {
    return this.http.post<Consulta>(this.url(equipeId), dados, {
      context: tratarNaTela(...FALHAS_DO_SERVIDOR),
    });
  }

  /** Da mais recente para a mais antiga. O colaborador recebe só as próprias. */
  historico(equipeId: Id): Observable<Consulta[]> {
    return this.http.get<Consulta[]>(this.url(equipeId), {
      context: tratarNaTela(...FALHAS_DO_SERVIDOR),
    });
  }

  /** Uma pergunta já feita, para abrir a resposta por um link. */
  obter(equipeId: Id, consultaId: Id): Observable<Consulta> {
    return this.http.get<Consulta>(`${this.url(equipeId)}/${consultaId}`, {
      context: tratarNaTela(404, ...FALHAS_DO_SERVIDOR),
    });
  }

  /** Acessório da tela inicial: se falhar, ela funciona sem as sugestões. */
  sugestoes(equipeId: Id): Observable<string[]> {
    return this.http.get<string[]>(`${this.url(equipeId)}/sugestoes`, {
      context: tratarNaTela(...FALHAS_DO_SERVIDOR),
    });
  }

  /** Em quantos documentos o assistente procura: os vigentes que já foram indexados. */
  totalDeDocumentos(equipeId: Id): Observable<number> {
    return this.http
      .get<Documento[]>(api(`/equipes/${equipeId}/documentos`), {
        context: tratarNaTela(...FALHAS_DO_SERVIDOR),
      })
      .pipe(
        map(
          (documentos) =>
            documentos.filter((d) => d.status === 'Vigente' && d.statusIndexacao === 'Indexado')
              .length,
        ),
      );
  }

  private url(equipeId: Id): `${string}/consultas` {
    return `${api(`/equipes/${equipeId}`)}/consultas`;
  }
}
