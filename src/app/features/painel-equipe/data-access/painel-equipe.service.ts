import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { api } from '@core/http/api';
import type { Id, PainelEquipe } from '@core/models';
import type { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class PainelEquipeService {
  private readonly http = inject(HttpClient);

  obter(equipeId: Id): Observable<PainelEquipe> {
    return this.http.get<PainelEquipe>(api(`/equipes/${equipeId}/painel`));
  }
}
