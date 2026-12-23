import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthService } from '@core/auth/auth.service';
import { Subject } from 'rxjs';
import { Dialogos } from './dialogos';

describe('Dialogos.confirmar', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideRouter([{ path: '**', children: [] }])],
    }),
  );

  const estavel = () => TestBed.tick();
  const botao = (texto: string) =>
    [...document.querySelectorAll<HTMLButtonElement>('app-confirmacao button')].find((b) =>
      b.textContent.includes(texto),
    )!;
  const esc = () => {
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    estavel();
  };

  function abrir(executar?: () => Subject<unknown>) {
    const respostas: boolean[] = [];
    TestBed.inject(Dialogos)
      .confirmar({
        titulo: 'Revogar?',
        detalhe: 'Sai das respostas.',
        confirmar: 'Revogar',
        executar,
      })
      .subscribe((resposta) => respostas.push(resposta));
    estavel();
    return respostas;
  }

  afterEach(() => document.querySelector('.cdk-overlay-container')?.remove());

  it('responde verdadeiro só quando a pessoa confirma', async () => {
    const confirmou = abrir();
    botao('Revogar').click();
    await vi.waitFor(() => expect(confirmou).toEqual([true]));

    const desistiu = abrir();
    esc();
    await vi.waitFor(() => expect(desistiu).toEqual([false]));
  });

  it('não fecha no meio do envio, continua aberto na falha e fecha no sucesso', async () => {
    let envio = new Subject<unknown>();
    const respostas = abrir(() => (envio = new Subject()));

    botao('Revogar').click();
    estavel();
    esc();
    botao('Cancelar').click();
    await new Promise((r) => setTimeout(r, 200));
    expect(respostas).toEqual([]);

    envio.error(new Error('500'));
    estavel();
    expect(botao('Revogar').getAttribute('aria-disabled')).toBeNull();

    botao('Revogar').click();
    envio.complete();
    await vi.waitFor(() => expect(respostas).toEqual([true]));
  });

  it.each([
    ['ao sair da conta', () => TestBed.inject(AuthService).sair()],
    ['ao ir para sem permissão', () => TestBed.inject(Router).navigateByUrl('/sem-permissao')],
  ])('fecha %s, mesmo no meio de um envio', async (_quando, acontecer) => {
    const respostas = abrir(() => new Subject());
    botao('Revogar').click();
    estavel();
    void acontecer();
    await vi.waitFor(() => expect(respostas).toEqual([false]));
  });
});
