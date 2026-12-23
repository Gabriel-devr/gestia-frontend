import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { AuthService } from '@core/auth/auth.service';
import { api } from '@core/http/api';
import { tratarNaTela } from '@core/http/contexto';
import type {
  AdicionarMembro,
  CriarEquipe,
  EditarEquipe,
  EquipeDetalhe,
  EquipeResumo,
  Id,
  MembroEquipe,
} from '@core/models';
import { catchError, map, type Observable, of, switchMap } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class EquipesService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);

  /** O Admin recebe todas as equipes da empresa; o Diretor, as que dirige. */
  listar(): Observable<EquipeResumo[]> {
    return this.http.get<EquipeResumo[]>(api('/equipes'));
  }

  obter(equipeId: Id): Observable<EquipeDetalhe> {
    return this.http.get<EquipeDetalhe>(api(`/equipes/${equipeId}`));
  }

  criar(dados: CriarEquipe): Observable<EquipeDetalhe> {
    return this.http
      .post<EquipeDetalhe>(api('/equipes'), dados, { context: tratarNaTela(400, 409) })
      .pipe(switchMap((equipe) => this.atualizarSeletor(equipe)));
  }

  editar(equipeId: Id, dados: EditarEquipe): Observable<EquipeDetalhe> {
    return this.http
      .put<EquipeDetalhe>(api(`/equipes/${equipeId}`), dados, { context: tratarNaTela(400, 409) })
      .pipe(switchMap((equipe) => this.atualizarSeletor(equipe)));
  }

  adicionarMembro(equipeId: Id, dados: AdicionarMembro): Observable<MembroEquipe> {
    return this.http.post<MembroEquipe>(api(`/equipes/${equipeId}/membros`), dados, {
      context: tratarNaTela(400, 409),
    });
  }

  encerrarVinculo(equipeId: Id, usuarioId: Id): Observable<void> {
    return this.http.delete<void>(api(`/equipes/${equipeId}/membros/${usuarioId}`));
  }

  /** Recarrega a sessão para o seletor do topo. A equipe já foi salva, então uma falha aqui não conta. */
  private atualizarSeletor(equipe: EquipeDetalhe): Observable<EquipeDetalhe> {
    return this.auth.recarregar().pipe(
      map(() => equipe),
      catchError(() => of(equipe)),
    );
  }
}
