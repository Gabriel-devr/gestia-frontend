import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { api } from '@core/http/api';
import type { PainelEmpresa } from '@core/models';
import type { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class PainelEmpresaService {
  private readonly http = inject(HttpClient);

  obter(): Observable<PainelEmpresa> {
    return this.http.get<PainelEmpresa>(api('/empresa/painel'));
  }
}
