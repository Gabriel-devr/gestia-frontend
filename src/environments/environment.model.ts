export interface Environment {
  /** Origem da API, sem barra no final e sem o prefixo `/api`. Vazia quando é a mesma do site. */
  apiUrl: string;
  /** Quando verdadeiro, as chamadas são respondidas em memória, sem back-end. */
  useMock: boolean;
}
