import type { EnvironmentProviders } from '@angular/core';

interface Base {
  /** Origem da API, sem barra no final e sem o prefixo `/api`. Vazia quando é a mesma do site. */
  apiUrl: string;
}

type CarregarMock = () => Promise<EnvironmentProviders>;

/**
 * Com `useMock` verdadeiro, as chamadas são respondidas em memória. O mock entra por importação
 * dinâmica declarada no próprio environment: onde ela não existe, o código dele nem é compilado.
 */
export type Environment = Base &
  ({ useMock: true; carregarMock: CarregarMock } | { useMock: false; carregarMock?: CarregarMock });
