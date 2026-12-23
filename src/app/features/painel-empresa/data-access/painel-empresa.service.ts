import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { api } from '@core/http/api';
import { tratarNaTela } from '@core/http/contexto';
import type { PainelEmpresa } from '@core/models';
import { FALHAS_DO_SERVIDOR } from '@shared/util/falhas';
import type { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class PainelEmpresaService {
  private readonly http = inject(HttpClient);

  obter(): Observable<PainelEmpresa> {
    return this.http.get<PainelEmpresa>(api('/empresa/painel'), {
      context: tratarNaTela(...FALHAS_DO_SERVIDOR),
    });
  }
}
