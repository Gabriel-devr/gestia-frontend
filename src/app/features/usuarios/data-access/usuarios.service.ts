import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { api } from '@core/http/api';
import { tratarNaTela } from '@core/http/contexto';
import type { Id, UsuarioDaEmpresa } from '@core/models';
import { FALHAS_DO_SERVIDOR } from '@shared/util/falhas';
import type { Observable } from 'rxjs';

/** O cadastro e a redefinição de senha estão em `PessoasService`, comuns ao Diretor. */
@Injectable({ providedIn: 'root' })
export class UsuariosService {
  private readonly http = inject(HttpClient);

  listar(): Observable<UsuarioDaEmpresa[]> {
    return this.http.get<UsuarioDaEmpresa[]>(api('/usuarios'), {
      context: tratarNaTela(...FALHAS_DO_SERVIDOR),
    });
  }

  alterarSituacao(usuarioId: Id, ativo: boolean): Observable<UsuarioDaEmpresa> {
    return this.http.patch<UsuarioDaEmpresa>(api(`/usuarios/${usuarioId}/status`), { ativo });
  }
}
