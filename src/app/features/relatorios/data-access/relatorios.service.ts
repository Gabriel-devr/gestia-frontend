import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { api } from '@core/http/api';
import { tratarNaTela } from '@core/http/contexto';
import type { GerarRelatorio, Id, Relatorio, RelatorioResumo } from '@core/models';
import { FALHAS_DO_SERVIDOR } from '@shared/util/falhas';
import type { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class RelatoriosService {
  private readonly http = inject(HttpClient);

  listar(equipeId: Id): Observable<RelatorioResumo[]> {
    return this.http.get<RelatorioResumo[]>(this.url(equipeId), {
      context: tratarNaTela(...FALHAS_DO_SERVIDOR),
    });
  }

  obter(equipeId: Id, relatorioId: Id): Observable<Relatorio> {
    return this.http.get<Relatorio>(`${this.url(equipeId)}/${relatorioId}`, {
      context: tratarNaTela(404, ...FALHAS_DO_SERVIDOR),
    });
  }

  gerar(equipeId: Id, periodo: GerarRelatorio): Observable<Relatorio> {
    return this.http.post<Relatorio>(this.url(equipeId), periodo, {
      context: tratarNaTela(400, ...FALHAS_DO_SERVIDOR),
    });
  }

  private url(equipeId: Id): string {
    return api(`/equipes/${equipeId}/relatorios`);
  }
}
