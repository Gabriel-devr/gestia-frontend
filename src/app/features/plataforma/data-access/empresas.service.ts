import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { api, parametros } from '@core/http/api';
import { tratarNaTela } from '@core/http/contexto';
import type { EmpresaDaPlataforma, FiltroEmpresas, Id, StatusOrganizacao } from '@core/models';
import { FALHAS_DO_SERVIDOR } from '@shared/util/falhas';
import type { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class EmpresasService {
  private readonly http = inject(HttpClient);

  listar(filtro?: FiltroEmpresas): Observable<EmpresaDaPlataforma[]> {
    return this.http.get<EmpresaDaPlataforma[]>(api('/plataforma/empresas'), {
      params: parametros(filtro),
      context: tratarNaTela(...FALHAS_DO_SERVIDOR),
    });
  }

  alterarStatus(empresaId: Id, status: StatusOrganizacao): Observable<EmpresaDaPlataforma> {
    return this.http.patch<EmpresaDaPlataforma>(api(`/plataforma/empresas/${empresaId}/status`), {
      status,
    });
  }
}
