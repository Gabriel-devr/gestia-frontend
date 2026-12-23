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
  TrechoFonte,
} from '@core/models';
import type { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class DecisoesService {
  private readonly http = inject(HttpClient);

  /** Para Minhas decisões, filtre por `propostaPorId`. */
  listar(equipeId: Id, filtro?: FiltroDecisoes): Observable<Decisao[]> {
    return this.http.get<Decisao[]>(this.url(equipeId), { params: parametros(filtro) });
  }

  obter(equipeId: Id, decisaoId: Id): Observable<Decisao> {
    return this.http.get<Decisao>(`${this.url(equipeId)}/${decisaoId}`);
  }

  propor(equipeId: Id, dados: ProporDecisao): Observable<Decisao> {
    return this.http.post<Decisao>(this.url(equipeId), dados, { context: tratarNaTela(400) });
  }

  aprovar(equipeId: Id, decisaoId: Id, dados: AprovarDecisao = {}): Observable<Decisao> {
    return this.http.post<Decisao>(`${this.url(equipeId)}/${decisaoId}/aprovar`, dados);
  }

  rejeitar(equipeId: Id, decisaoId: Id, dados: RejeitarDecisao): Observable<Decisao> {
    return this.http.post<Decisao>(`${this.url(equipeId)}/${decisaoId}/rejeitar`, dados, {
      context: tratarNaTela(400),
    });
  }

  /** Resposta do assistente que deu origem à proposta, para já trazer as fontes. */
  consultaDeOrigem(equipeId: Id, consultaId: Id): Observable<Consulta> {
    return this.http.get<Consulta>(api(`/equipes/${equipeId}/consultas/${consultaId}`));
  }

  /** Trechos que o assistente já citou para a pessoa, usados em "Adicionar fonte". */
  fontesDisponiveis(equipeId: Id, busca?: string): Observable<TrechoFonte[]> {
    return this.http.get<TrechoFonte[]>(api(`/equipes/${equipeId}/consultas/trechos-citados`), {
      params: parametros({ busca }),
    });
  }

  private url(equipeId: Id): string {
    return api(`/equipes/${equipeId}/decisoes`);
  }
}
