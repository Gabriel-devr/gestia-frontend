import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { api } from '@core/http/api';
import type { Consulta, Id, Perguntar } from '@core/models';
import type { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AssistenteService {
  private readonly http = inject(HttpClient);

  /** Sem evidência nos documentos, a resposta vem com `encontrouEvidencia` falso. */
  perguntar(equipeId: Id, dados: Perguntar): Observable<Consulta> {
    return this.http.post<Consulta>(api(`/equipes/${equipeId}/consultas`), dados);
  }

  /** Da mais recente para a mais antiga. O colaborador recebe só as próprias. */
  historico(equipeId: Id): Observable<Consulta[]> {
    return this.http.get<Consulta[]>(api(`/equipes/${equipeId}/consultas`));
  }

  sugestoes(equipeId: Id): Observable<string[]> {
    return this.http.get<string[]>(api(`/equipes/${equipeId}/consultas/sugestoes`));
  }
}
