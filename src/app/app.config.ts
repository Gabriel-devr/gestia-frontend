import { registerLocaleData } from '@angular/common';
import { provideHttpClient, withInterceptors, withInterceptorsFromDi } from '@angular/common/http';
import ptBr from '@angular/common/locales/pt';
import {
  ApplicationConfig,
  DEFAULT_CURRENCY_CODE,
  LOCALE_ID,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import {
  provideRouter,
  TitleStrategy,
  withComponentInputBinding,
  withRouterConfig,
} from '@angular/router';
import { erroInterceptor } from '@core/http/erro.interceptor';
import { jwtInterceptor } from '@core/http/jwt.interceptor';
import { renovacaoInterceptor } from '@core/http/renovacao.interceptor';
import { TituloStrategy } from '@core/navegacao/titulo.strategy';
import { CARREGAR_TOAST } from '@core/notificacoes/toast';
import { routes } from './app.routes';

registerLocaleData(ptBr, 'pt-BR');

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Os interceptors vindos da injeção rodam por último: é por ali que o mock se encaixa.
    provideHttpClient(
      withInterceptors([erroInterceptor, renovacaoInterceptor, jwtInterceptor]),
      withInterceptorsFromDi(),
    ),
    provideRouter(
      routes,
      withComponentInputBinding(),
      // Desistir de sair com o voltar do navegador devolve também a posição no histórico.
      withRouterConfig({ canceledNavigationResolution: 'computed' }),
    ),
    { provide: TitleStrategy, useExisting: TituloStrategy },
    {
      provide: CARREGAR_TOAST,
      useValue: () => import('@shared/ui/toast/exibidor-toast').then((m) => m.ExibidorToast),
    },
    { provide: LOCALE_ID, useValue: 'pt-BR' },
    { provide: DEFAULT_CURRENCY_CODE, useValue: 'BRL' },
  ],
};
