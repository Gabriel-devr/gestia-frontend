import {
  HttpClient,
  HttpErrorResponse,
  provideHttpClient,
  withInterceptorsFromDi,
} from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { api } from '@core/http/api';
import type { ProblemDetails, RespostaLogin } from '@core/models';
import { firstValueFrom } from 'rxjs';
import { SENHA_PADRAO } from '../banco/sementes/empresas';
import { ATRASO_MOCK } from '../mock.interceptor';
import { provideMock } from '../provide-mock';

type Caminho = `/${string}`;

/** Conversa com o mock pelo HttpClient, como os services fazem, em nome de uma pessoa. */
export class ClienteDeTeste {
  constructor(readonly token: string | null) {}

  get<T>(caminho: Caminho): Promise<T> {
    return this.pedir<T>('GET', caminho);
  }

  post<T>(caminho: Caminho, body: unknown = {}): Promise<T> {
    return this.pedir<T>('POST', caminho, body);
  }

  put<T>(caminho: Caminho, body: unknown): Promise<T> {
    return this.pedir<T>('PUT', caminho, body);
  }

  patch<T>(caminho: Caminho, body: unknown): Promise<T> {
    return this.pedir<T>('PATCH', caminho, body);
  }

  delete(caminho: Caminho): Promise<unknown> {
    return this.pedir('DELETE', caminho);
  }

  private pedir<T>(metodo: string, caminho: Caminho, body?: unknown): Promise<T> {
    const [url = '', params] = api(caminho).split('?');
    const headers: Record<string, string> = this.token
      ? { Authorization: `Bearer ${this.token}` }
      : {};
    return firstValueFrom(
      TestBed.inject(HttpClient).request<T>(metodo, url, {
        body,
        headers,
        params: Object.fromEntries(new URLSearchParams(params)),
      }),
    );
  }
}

export function configurarMock(): void {
  TestBed.configureTestingModule({
    providers: [
      provideHttpClient(withInterceptorsFromDi()),
      provideMock(),
      { provide: ATRASO_MOCK, useValue: 0 },
    ],
  });
}

export const anonimo = () => new ClienteDeTeste(null);

export async function entrarComo(email: string, senha = SENHA_PADRAO): Promise<ClienteDeTeste> {
  const { token } = await anonimo().post<RespostaLogin>('/auth/login', { email, senha });
  return new ClienteDeTeste(token);
}

/** Espera a falha e devolve o problema; se a chamada der certo, o teste quebra. */
export async function problemaDe(chamada: Promise<unknown>): Promise<ProblemDetails> {
  try {
    await chamada;
  } catch (erro) {
    if (erro instanceof HttpErrorResponse) return erro.error as ProblemDetails;
    throw erro;
  }
  throw new Error('A chamada deveria ter falhado.');
}

export async function statusDe(chamada: Promise<unknown>): Promise<number> {
  return (await problemaDe(chamada)).status;
}
