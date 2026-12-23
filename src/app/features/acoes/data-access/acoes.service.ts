import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { api, parametros } from '@core/http/api';
import { tratarNaTela } from '@core/http/contexto';
import type { Acao, CriarAcao, Decisao, FiltroAcoes, Id, MembroEquipe } from '@core/models';
import { FALHAS_DO_SERVIDOR } from '@shared/util/falhas';
import type { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AcoesService {
  private readonly http = inject(HttpClient);

  listar(equipeId: Id, filtro?: FiltroAcoes): Observable<Acao[]> {
    return this.http.get<Acao[]>(this.url(equipeId), {
      params: parametros(filtro),
      context: tratarNaTela(...FALHAS_DO_SERVIDOR),
    });
  }

  /** Ações da pessoa logada em todas as equipes dela. */
  listarMinhas(): Observable<Acao[]> {
    return this.http.get<Acao[]>(api('/acoes/minhas'), {
      context: tratarNaTela(...FALHAS_DO_SERVIDOR),
    });
  }

  criar(equipeId: Id, dados: CriarAcao): Observable<Acao> {
    return this.http.post<Acao>(this.url(equipeId), dados, { context: tratarNaTela(400) });
  }

  /** Opções do campo "Responsável". */
  responsaveis(equipeId: Id): Observable<MembroEquipe[]> {
    return this.http.get<MembroEquipe[]>(api(`/equipes/${equipeId}/membros`), {
      context: tratarNaTela(...FALHAS_DO_SERVIDOR),
    });
  }

  /** Opções do campo "Decisão de origem". */
  decisoesAprovadas(equipeId: Id): Observable<Decisao[]> {
    return this.http.get<Decisao[]>(api(`/equipes/${equipeId}/decisoes`), {
      params: parametros({ status: 'Aprovada' }),
      context: tratarNaTela(...FALHAS_DO_SERVIDOR),
    });
  }

  private url(equipeId: Id): string {
    return api(`/equipes/${equipeId}/acoes`);
  }
}
