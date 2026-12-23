import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { api, parametros } from '@core/http/api';
import { tratarNaTela } from '@core/http/contexto';
import type {
  AprovarDecisao,
  Consulta,
  Decisao,
  FiltroDecisoes,
  Id,
  ProporDecisao,
  RejeitarDecisao,
} from '@core/models';
import { FALHAS_DO_SERVIDOR } from '@shared/util/falhas';
import { map, type Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class DecisoesService {
  private readonly http = inject(HttpClient);

  /** Para Minhas decisões, filtre por `propostaPorId`. */
  listar(equipeId: Id, filtro?: FiltroDecisoes): Observable<Decisao[]> {
    return this.http.get<Decisao[]>(this.url(equipeId), {
      params: parametros(filtro),
      context: tratarNaTela(...FALHAS_DO_SERVIDOR),
    });
  }

  obter(equipeId: Id, decisaoId: Id): Observable<Decisao> {
    return this.http.get<Decisao>(`${this.url(equipeId)}/${decisaoId}`, {
      context: tratarNaTela(404, ...FALHAS_DO_SERVIDOR),
    });
  }

  propor(equipeId: Id, dados: ProporDecisao): Observable<Decisao> {
    return this.http.post<Decisao>(this.url(equipeId), dados, { context: tratarNaTela(400) });
  }

  aprovar(equipeId: Id, decisaoId: Id, dados: AprovarDecisao = {}): Observable<Decisao> {
    return this.http.post<Decisao>(`${this.url(equipeId)}/${decisaoId}/aprovar`, dados, {
      context: tratarNaTela(409),
    });
  }

  rejeitar(equipeId: Id, decisaoId: Id, dados: RejeitarDecisao): Observable<Decisao> {
    return this.http.post<Decisao>(`${this.url(equipeId)}/${decisaoId}/rejeitar`, dados, {
      context: tratarNaTela(400, 409),
    });
  }

  /** Resposta do assistente que deu origem à proposta, para já trazer as fontes. */
  consultaDeOrigem(equipeId: Id, consultaId: Id): Observable<Consulta> {
    return this.http.get<Consulta>(api(`/equipes/${equipeId}/consultas/${consultaId}`), {
      context: tratarNaTela(404, ...FALHAS_DO_SERVIDOR),
    });
  }

  /** Respostas que já citaram trechos para a pessoa, de onde sai o "Adicionar fonte". */
  consultasComFontes(equipeId: Id): Observable<Consulta[]> {
    return this.http
      .get<Consulta[]>(api(`/equipes/${equipeId}/consultas`), {
        context: tratarNaTela(...FALHAS_DO_SERVIDOR),
      })
      .pipe(map((consultas) => consultas.filter(({ citacoes }) => citacoes.length > 0)));
  }

  private url(equipeId: Id): string {
    return api(`/equipes/${equipeId}/decisoes`);
  }
}
