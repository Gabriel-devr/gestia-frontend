import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { api } from '@core/http/api';
import { tratarNaTela } from '@core/http/contexto';
import type { CadastrarMembro, Id, PessoaDaEmpresa, UsuarioDaEmpresa } from '@core/models';
import type { Observable } from 'rxjs';

/**
 * Cadastro e senha de pessoas. Fica em shared porque o Admin faz isso em Usuários e o Diretor,
 * em Equipes.
 */
@Injectable({ providedIn: 'root' })
export class PessoasService {
  private readonly http = inject(HttpClient);

  /** Quem pode ser escolhido como membro de uma equipe: ativos da empresa, sem o Admin. */
  listarParaEquipe(): Observable<PessoaDaEmpresa[]> {
    return this.http.get<PessoaDaEmpresa[]>(api('/usuarios/opcoes'));
  }

  cadastrar(dados: CadastrarMembro): Observable<UsuarioDaEmpresa> {
    return this.http.post<UsuarioDaEmpresa>(api('/usuarios'), dados, {
      context: tratarNaTela(400, 409),
    });
  }

  redefinirSenha(usuarioId: Id, novaSenha: string): Observable<void> {
    return this.http.patch<void>(
      api(`/usuarios/${usuarioId}/senha`),
      { novaSenha },
      { context: tratarNaTela(400) },
    );
  }
}
