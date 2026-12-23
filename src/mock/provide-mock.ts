import { HTTP_INTERCEPTORS } from '@angular/common/http';
import {
  APP_BOOTSTRAP_LISTENER,
  ApplicationRef,
  createComponent,
  type EnvironmentProviders,
  inject,
  makeEnvironmentProviders,
} from '@angular/core';
import { BancoMock } from './banco/banco';
import { MockInterceptor } from './mock.interceptor';
import { ServidorMock } from './servidor/servidor';
import { TrocaUsuario } from './troca-usuario/troca-usuario';

/** Tudo o que liga o mock. Só os environments importam este arquivo. */
export function provideMock(): EnvironmentProviders {
  return makeEnvironmentProviders([
    BancoMock,
    ServidorMock,
    { provide: HTTP_INTERCEPTORS, useClass: MockInterceptor, multi: true },
    { provide: APP_BOOTSTRAP_LISTENER, useFactory: mostrarTrocaDeUsuario, multi: true },
  ]);
}

/** O painel é criado por fora do App, para nenhuma tela precisar saber que ele existe. */
function mostrarTrocaDeUsuario(): () => void {
  const app = inject(ApplicationRef);
  return () => {
    const painel = createComponent(TrocaUsuario, { environmentInjector: app.injector });
    document.body.append(painel.location.nativeElement);
    app.attachView(painel.hostView);
  };
}
