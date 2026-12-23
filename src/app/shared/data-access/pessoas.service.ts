import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { AuthService } from '@core/auth/auth.service';
import { api } from '@core/http/api';
import { tratarNaTela } from '@core/http/contexto';
import type { CadastrarMembro, Id, PessoaDaEmpresa, UsuarioDaEmpresa } from '@core/models';
import { FALHAS_DO_SERVIDOR } from '@shared/util/falhas';
import { type Observable, tap } from 'rxjs';
import { atualizarSeletor } from './atualizar-seletor';

/**
 * Cadastro e senha de pessoas. Fica em shared porque o Admin faz isso em Usuários e o Diretor,
 * em Equipes.
 */
@Injectable({ providedIn: 'root' })
export class PessoasService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);

  /** Quem pode ser escolhido como membro de uma equipe: ativos da empresa, sem o Admin. */
  listarParaEquipe(): Observable<PessoaDaEmpresa[]> {
    return this.http.get<PessoaDaEmpresa[]>(api('/usuarios/opcoes'), {
      context: tratarNaTela(...FALHAS_DO_SERVIDOR),
    });
  }

  cadastrar(dados: CadastrarMembro): Observable<UsuarioDaEmpresa> {
    return this.http
      .post<UsuarioDaEmpresa>(api('/usuarios'), dados, { context: tratarNaTela(400, 409) })
      .pipe(tap(() => atualizarSeletor(this.auth)));
  }

  redefinirSenha(usuarioId: Id, novaSenha: string): Observable<void> {
    return this.http.patch<void>(
      api(`/usuarios/${usuarioId}/senha`),
      { novaSenha },
      { context: tratarNaTela(400, 403, 409) },
    );
  }
}
