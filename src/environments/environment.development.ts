import type { Environment } from './environment.model';

export const environment: Environment = {
  // Mesma origem do site: o proxy.conf.json leva /api à API local, e o cookie da sessão funciona.
  apiUrl: '',
  // Troque para true para usar os dados simulados, sem a API.
  useMock: false,
  carregarMock: () => import('@mock/provide-mock').then((m) => m.provideMock()),
};
