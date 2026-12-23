import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { api } from '@core/http/api';
import { tratarNaTela } from '@core/http/contexto';
import type { Id, PainelEquipe } from '@core/models';
import { FALHAS_DO_SERVIDOR } from '@shared/util/falhas';
import type { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class PainelEquipeService {
  private readonly http = inject(HttpClient);

  obter(equipeId: Id): Observable<PainelEquipe> {
    return this.http.get<PainelEquipe>(api(`/equipes/${equipeId}/painel`), {
      context: tratarNaTela(...FALHAS_DO_SERVIDOR),
    });
  }
}
