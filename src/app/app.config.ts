import { registerLocaleData } from '@angular/common';
import { provideHttpClient, withInterceptors, withInterceptorsFromDi } from '@angular/common/http';
import ptBr from '@angular/common/locales/pt';
import {
  ApplicationConfig,
  DEFAULT_CURRENCY_CODE,
  LOCALE_ID,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { MAT_DATE_LOCALE } from '@angular/material/core';
import { provideRouter, TitleStrategy, withComponentInputBinding } from '@angular/router';
import { erroInterceptor } from '@core/http/erro.interceptor';
import { jwtInterceptor } from '@core/http/jwt.interceptor';
import { TituloStrategy } from '@core/navegacao/titulo.strategy';
import { COMPONENTE_TOAST } from '@core/notificacoes/toast';
import { Toast } from '@shared/ui/toast/toast';
import { routes } from './app.routes';

registerLocaleData(ptBr, 'pt-BR');

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Os interceptors vindos da injeção rodam por último: é por ali que o mock se encaixa.
    provideHttpClient(
      withInterceptors([erroInterceptor, jwtInterceptor]),
      withInterceptorsFromDi(),
    ),
    provideRouter(routes, withComponentInputBinding()),
    { provide: TitleStrategy, useExisting: TituloStrategy },
    { provide: COMPONENTE_TOAST, useValue: Toast },
    { provide: LOCALE_ID, useValue: 'pt-BR' },
    { provide: DEFAULT_CURRENCY_CODE, useValue: 'BRL' },
    { provide: MAT_DATE_LOCALE, useValue: 'pt-BR' },
  ],
};
