import type { Environment } from './environment.model';

export const environment: Environment = {
  apiUrl: 'http://localhost:5000',
  // Troque para false para usar a API local.
  useMock: true,
  carregarMock: () => import('@mock/provide-mock').then((m) => m.provideMock()),
};
