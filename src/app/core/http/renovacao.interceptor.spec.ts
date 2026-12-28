import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthService } from '@core/auth/auth.service';
import { NotificacaoService } from '@core/notificacoes/notificacao.service';
import { api } from './api';
import { erroInterceptor } from './erro.interceptor';
import { jwtInterceptor } from './jwt.interceptor';
import { renovacaoInterceptor } from './renovacao.interceptor';

@Component({ template: '' })
class Vazia {}

const VENCIDO = { status: 401, statusText: 'erro' };

describe('renovacaoInterceptor', () => {
  const erroNoToast = vi.fn();
  let auth: AuthService;
  let http: HttpClient;
  let servidor: HttpTestingController;
  let router: Router;

  beforeEach(async () => {
    erroNoToast.mockReset();
    localStorage.setItem('gestia.token', 't1');
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(
          withInterceptors([erroInterceptor, renovacaoInterceptor, jwtInterceptor]),
        ),
        provideHttpClientTesting(),
        provideRouter([{ path: '**', component: Vazia }]),
        { provide: NotificacaoService, useValue: { erro: erroNoToast } },
      ],
    });
    auth = TestBed.inject(AuthService);
    http = TestBed.inject(HttpClient);
    servidor = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    await router.navigateByUrl('/minhas-acoes');
  });

  afterEach(() => servidor.verify());

  const renovar = (token = 't2', id = 'u1') =>
    servidor.expectOne(api('/auth/renovar')).flush({ token, usuario: { id } });
  const tokenDe = (caminho: '/x' | '/y') => {
    const pedido = servidor.expectOne(api(caminho));
    return { pedido, token: pedido.request.headers.get('Authorization') };
  };

  it('com o token vencido, renova e repete o pedido sem a pessoa notar', () => {
    const recebido = vi.fn();
    http.post(api('/x'), { a: 1 }).subscribe(recebido);
    servidor.expectOne(api('/x')).flush(null, VENCIDO);
    renovar();

    const { pedido, token } = tokenDe('/x');
    expect(token).toBe('Bearer t2');
    expect(pedido.request.body).toEqual({ a: 1 });
    pedido.flush({ ok: true });

    expect(recebido).toHaveBeenCalledExactlyOnceWith({ ok: true });
    expect(localStorage.getItem('gestia.token')).toBe('t2');
    expect(router.url).toBe('/minhas-acoes');
  });

  it('confere a sessão antes de mandar um arquivo, que só sai com o token novo', () => {
    const recebido = vi.fn();
    http.post(api('/x'), new FormData()).subscribe(recebido);
    servidor.expectNone(api('/x'));
    servidor.expectOne(api('/me')).flush(null, VENCIDO);
    renovar();
    servidor.expectNone(api('/x'));
    servidor.expectOne(api('/me')).flush({});

    const { pedido, token } = tokenDe('/x');
    expect(token).toBe('Bearer t2');
    pedido.flush({ ok: true });
    expect(recebido).toHaveBeenCalledExactlyOnceWith({ ok: true });
  });

  it('renova uma vez só para vários pedidos, mesmo para o que volta depois', () => {
    http.get(api('/x')).subscribe();
    http.get(api('/y')).subscribe();
    const atrasado = servidor.expectOne(api('/y'));
    servidor.expectOne(api('/x')).flush(null, VENCIDO);
    renovar();
    tokenDe('/x').pedido.flush({});

    atrasado.flush(null, VENCIDO);
    const { pedido, token } = tokenDe('/y');
    expect(token).toBe('Bearer t2');
    pedido.flush({});
  });

  it('volta ao login se a sessão não pode ser renovada', async () => {
    http.get(api('/x')).subscribe({ error: () => undefined });
    servidor.expectOne(api('/x')).flush(null, VENCIDO);
    servidor.expectOne(api('/auth/renovar')).flush(null, VENCIDO);

    await vi.waitFor(() => expect(router.url).toBe('/login?voltar=%2Fminhas-acoes'));
    expect(auth.token()).toBeNull();
  });

  it('volta ao login se o token novo também é recusado, sem tentar de novo', async () => {
    http.get(api('/x')).subscribe({ error: () => undefined });
    servidor.expectOne(api('/x')).flush(null, VENCIDO);
    renovar();
    servidor.expectOne(api('/x')).flush(null, VENCIDO);

    await vi.waitFor(() => expect(router.url).toContain('/login'));
  });

  it('com o servidor fora do ar na renovação, avisa uma vez e mantém a sessão', () => {
    const aoFalhar = vi.fn();
    http.get(api('/x')).subscribe({ error: aoFalhar });
    servidor.expectOne(api('/x')).flush(null, VENCIDO);
    servidor.expectOne(api('/auth/renovar')).flush(null, { status: 503, statusText: 'erro' });

    expect(aoFalhar).toHaveBeenCalledOnce();
    expect(erroNoToast).toHaveBeenCalledOnce();
    expect(auth.token()).toBe('t1');
    expect(router.url).toBe('/minhas-acoes');
  });

  it('não assume a conta com que outra aba entrou', async () => {
    auth.carregar().subscribe();
    servidor.expectOne(api('/me')).flush({ id: 'u1', papelSistema: 'Usuario', equipes: [] });
    http.get(api('/x')).subscribe({ error: () => undefined });
    servidor.expectOne(api('/x')).flush(null, VENCIDO);
    localStorage.setItem('gestia.token', 'da-outra-aba');
    renovar('de-outra-pessoa', 'u2');

    await vi.waitFor(() => expect(router.url).toContain('/login'));
    expect(auth.token()).toBeNull();
    expect(localStorage.getItem('gestia.token')).toBe('da-outra-aba');
  });

  it('ignora a renovação que chega depois de a pessoa sair', () => {
    http.get(api('/x')).subscribe({ error: () => undefined });
    servidor.expectOne(api('/x')).flush(null, VENCIDO);
    const renovacao = servidor.expectOne(api('/auth/renovar'));
    auth.sair();
    renovacao.flush({ token: 't2', usuario: { id: 'u1' } });

    expect(auth.token()).toBeNull();
    expect(localStorage.getItem('gestia.token')).toBeNull();
  });

  it('não renova no erro de login, que é de senha', () => {
    http.post(api('/auth/login'), {}).subscribe({ error: () => undefined });
    servidor.expectOne(api('/auth/login')).flush(null, VENCIDO);
  });

  it('ao sair, encerra a sessão também no servidor, ainda com o token', () => {
    localStorage.setItem('gestia.token', 'renovado-em-outra-aba');
    auth.encerrar();

    const pedido = servidor.expectOne(api('/auth/sair'));
    expect(pedido.request.headers.get('Authorization')).toBe('Bearer t1');
    expect(auth.token()).toBeNull();
    expect(localStorage.getItem('gestia.token')).toBeNull();
    pedido.flush(null, { status: 503, statusText: 'erro' });
    expect(erroNoToast).not.toHaveBeenCalled();
  });
});
