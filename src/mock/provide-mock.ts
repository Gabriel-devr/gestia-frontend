import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { type EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { BancoMock } from './banco/banco';
import { MockInterceptor } from './mock.interceptor';
import { ServidorMock } from './servidor/servidor';

/** Tudo o que liga o mock. Só os environments importam este arquivo. */
export function provideMock(): EnvironmentProviders {
  return makeEnvironmentProviders([
    BancoMock,
    ServidorMock,
    { provide: HTTP_INTERCEPTORS, useClass: MockInterceptor, multi: true },
  ]);
}
