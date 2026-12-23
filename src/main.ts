import { mergeApplicationConfig } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { environment } from '@environments/environment';
import { App } from './app/app';
import { appConfig } from './app/app.config';

async function iniciar(): Promise<void> {
  const mock = environment.useMock ? [await environment.carregarMock()] : [];
  await bootstrapApplication(App, mergeApplicationConfig(appConfig, { providers: mock }));
}

iniciar().catch((erro: unknown) => console.error(erro));
