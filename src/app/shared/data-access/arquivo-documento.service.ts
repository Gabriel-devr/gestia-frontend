import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { api } from '@core/http/api';
import type { ArquivoDocumento, Id } from '@core/models';
import type { Observable } from 'rxjs';

/** Fica em shared porque Documentos, Assistente e Decisões abrem o arquivo de origem. */
@Injectable({ providedIn: 'root' })
export class ArquivoDocumentoService {
  private readonly http = inject(HttpClient);

  /** O link expira em minutos: peça um novo a cada abertura. */
  obterLink(equipeId: Id, documentoId: Id): Observable<ArquivoDocumento> {
    return this.http.get<ArquivoDocumento>(
      api(`/equipes/${equipeId}/documentos/${documentoId}/arquivo`),
    );
  }
}
