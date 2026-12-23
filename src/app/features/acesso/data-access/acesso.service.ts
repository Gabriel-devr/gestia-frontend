import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { AuthService } from '@core/auth/auth.service';
import { api } from '@core/http/api';
import { tratarNaTela } from '@core/http/contexto';
import type {
  CadastrarEmpresa,
  RedefinirSenhaComToken,
  RespostaLogin,
  UsuarioAtual,
} from '@core/models';
import { type Observable, switchMap } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AcessoService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);

  /** Cria a empresa e já entra como Admin dela. */
  cadastrarEmpresa(dados: CadastrarEmpresa): Observable<UsuarioAtual> {
    return this.http
      .post<RespostaLogin>(api('/empresas/cadastro'), dados, { context: tratarNaTela(400, 409) })
      .pipe(switchMap((resposta) => this.auth.iniciarSessao(resposta)));
  }

  /** Responde igual para e-mail inexistente, para não revelar quem tem conta. */
  pedirNovaSenha(email: string): Observable<void> {
    return this.http.post<void>(
      api('/auth/esqueci-senha'),
      { email },
      { context: tratarNaTela(400) },
    );
  }

  redefinirSenha(dados: RedefinirSenhaComToken): Observable<void> {
    return this.http.post<void>(api('/auth/redefinir-senha'), dados, {
      context: tratarNaTela(400),
    });
  }
}
