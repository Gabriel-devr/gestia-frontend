import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthService } from '@core/auth/auth.service';
import { NotificacaoService } from '@core/notificacoes/notificacao.service';
import { sessaoAtualizadaGuard } from '@core/guards/sessao-atualizada.guard';
import { api } from './api';
import { tratarNaTela } from './contexto';
import { erroInterceptor } from './erro.interceptor';
import { jwtInterceptor } from './jwt.interceptor';

@Component({ template: '' })
class Vazia {}

const RECUSA = { status: 403, statusText: 'erro' };

describe('interceptors', () => {
  const erroNoToast = vi.fn();
  let http: HttpClient;
  let servidor: HttpTestingController;
  let router: Router;

  beforeEach(async () => {
    erroNoToast.mockReset();
    localStorage.setItem('gestia.token', 't1');
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([erroInterceptor, jwtInterceptor])),
        provideHttpClientTesting(),
        provideRouter([
          { path: 'sem-permissao', component: Vazia, canActivate: [sessaoAtualizadaGuard] },
          { path: '**', component: Vazia },
        ]),
        { provide: NotificacaoService, useValue: { erro: erroNoToast } },
      ],
    });
    http = TestBed.inject(HttpClient);
    servidor = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    await router.navigateByUrl('/minhas-acoes');
  });

  function falhar(status: number, detail = 'Detalhe', context = tratarNaTela()) {
    const aoFalhar = vi.fn();
    http.get(api('/x'), { context }).subscribe({ error: aoFalhar });
    servidor.expectOne(api('/x')).flush({ title: 'T', detail }, { status, statusText: 'erro' });
    return aoFalhar;
  }

  it('envia o token só para a API', () => {
    http.get(api('/x')).subscribe();
    http.get('https://outro-site.com/x').subscribe();
    expect(servidor.expectOne(api('/x')).request.headers.get('Authorization')).toBe('Bearer t1');
    expect(
      servidor.expectOne('https://outro-site.com/x').request.headers.has('Authorization'),
    ).toBe(false);
  });

  it('no 401, encerra a sessão e volta ao login lembrando a página', async () => {
    falhar(401);
    await vi.waitFor(() => expect(router.url).toBe('/login?voltar=%2Fminhas-acoes'));
    expect(TestBed.inject(AuthService).token()).toBeNull();
  });

  it('ignora o 401 atrasado de uma sessão que já foi trocada', () => {
    const auth = TestBed.inject(AuthService);
    http.get(api('/x')).subscribe({ error: () => undefined });
    auth.iniciarSessao({ token: 't2' } as never).subscribe();
    servidor.expectOne(api('/x')).flush(null, { status: 401, statusText: 'erro' });
    expect(auth.token()).toBe('t2');
  });

  it('descarta a resposta e o erro que chegam depois de sair, mesmo se a pessoa voltar', async () => {
    const auth = TestBed.inject(AuthService);
    const reagir = vi.fn();
    const observador = { next: reagir, error: reagir, complete: reagir };
    http.get(api('/a')).subscribe(observador);
    http.get(api('/b')).subscribe(observador);
    http.get(api('/c')).subscribe(observador);
    auth.sair();
    auth.iniciarSessao({ token: 't1' } as never).subscribe();
    servidor.expectOne(api('/a')).flush({ id: 1 });
    servidor.expectOne(api('/b')).flush(null, { status: 500, statusText: 'erro' });
    servidor.expectOne(api('/c')).flush(null, { status: 403, statusText: 'erro' });
    await new Promise((pronto) => setTimeout(pronto));
    expect(reagir).not.toHaveBeenCalled();
    expect(erroNoToast).not.toHaveBeenCalled();
    expect(router.url).toBe('/minhas-acoes');
  });

  it('no 403, relê a sessão e abre a tela sem permissão', async () => {
    falhar(403);
    const eu = { id: 'u1', papelSistema: 'Usuario', equipes: [] };
    await vi.waitFor(() => servidor.expectOne(api('/me')).flush(eu));
    expect(TestBed.inject(AuthService).equipes()).toEqual([]);
    await vi.waitFor(() => expect(router.url).toBe('/sem-permissao'));
  });

  it('relê a sessão uma vez quando a tela inteira é recusada, sem laço se isso também falhar', async () => {
    for (const caminho of ['/a', '/b', '/c'] as const) {
      http.get(api(caminho)).subscribe({ error: () => undefined });
    }
    for (const caminho of ['/a', '/b', '/c'] as const) {
      servidor.expectOne(api(caminho)).flush(null, { status: 403, statusText: 'erro' });
    }
    await vi.waitFor(() => servidor.expectOne(api('/me')).flush(null, RECUSA));
    await vi.waitFor(() => expect(router.url).toBe('/sem-permissao'));
    http.get(api('/d')).subscribe({ error: () => undefined });
    servidor.expectOne(api('/d')).flush(null, RECUSA);
    await new Promise((pronto) => setTimeout(pronto));
    servidor.verify();
  });

  it('mostra os demais erros em toast e repassa a falha', () => {
    const aoFalhar = falhar(409, 'Esta decisão já foi avaliada.');
    expect(erroNoToast).toHaveBeenCalledWith('Esta decisão já foi avaliada.');
    expect(aoFalhar).toHaveBeenCalledOnce();
  });

  it('não duplica o erro que a tela avisou que trataria', () => {
    falhar(409, 'E-mail já cadastrado.', tratarNaTela(409));
    expect(erroNoToast).not.toHaveBeenCalled();
  });
});
