import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { api } from '@core/http/api';
import type { UsuarioAtual } from '@core/models';
import { AuthService } from './auth.service';

const MARINA: UsuarioAtual = {
  id: 'u1',
  nome: 'Marina',
  email: 'marina@empresa.com.br',
  papelSistema: 'Usuario',
  organizacaoId: 'o1',
  organizacaoNome: 'Empresa',
  equipes: [
    { equipeId: 'e1', nome: 'Operações', papel: 'Diretor', totalMembros: 8 },
    { equipeId: 'e2', nome: 'Qualidade', papel: 'Colaborador', totalMembros: 3 },
  ],
};

function montar() {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
  return { auth: TestBed.inject(AuthService), http: TestBed.inject(HttpTestingController) };
}

function entrar(auth: AuthService, http: HttpTestingController, usuario = MARINA, token = 't1') {
  auth.entrar({ email: usuario.email, senha: 'x' }).subscribe();
  http.expectOne(api('/auth/login')).flush({ token, usuario });
  http.expectOne(api('/me')).flush(usuario);
}

describe('AuthService', () => {
  beforeEach(() => localStorage.clear());

  it('guarda usuário, equipes e papel ao entrar', () => {
    const { auth, http } = montar();
    entrar(auth, http);

    expect(auth.token()).toBe('t1');
    expect(auth.usuario()?.nome).toBe('Marina');
    expect(auth.equipeSelecionada()?.equipeId).toBe('e1');
    expect(auth.papelNaEquipe()).toBe('Diretor');
  });

  it('muda o papel junto com a equipe e ignora equipe alheia', () => {
    const { auth, http } = montar();
    entrar(auth, http);

    auth.selecionarEquipe('e2');
    expect(auth.papelNaEquipe()).toBe('Colaborador');

    auth.selecionarEquipe('de-outra-pessoa');
    expect(auth.equipeSelecionada()?.equipeId).toBe('e2');
  });

  it('recupera sessão e equipe depois de recarregar a página', () => {
    const antes = montar();
    entrar(antes.auth, antes.http);
    antes.auth.selecionarEquipe('e2');

    const { auth, http } = montar();
    expect(auth.token()).toBe('t1');
    auth.carregar().subscribe();
    http.expectOne(api('/me')).flush(MARINA);
    expect(auth.equipeSelecionada()?.equipeId).toBe('e2');
  });

  it('faz uma só requisição quando vários guards pedem a sessão ao mesmo tempo', () => {
    localStorage.setItem('gestia.token', 't1');
    const { auth, http } = montar();
    const recebidos: (string | undefined)[] = [];
    auth.carregar().subscribe((u) => recebidos.push(u?.nome));
    auth.carregar().subscribe((u) => recebidos.push(u?.nome));

    http.expectOne(api('/me')).flush(MARINA);
    expect(recebidos).toEqual(['Marina', 'Marina']);
  });

  it('limpa tudo ao sair, inclusive no navegador', () => {
    const { auth, http } = montar();
    entrar(auth, http);
    auth.sair();

    expect(auth.token()).toBeNull();
    expect(auth.usuario()).toBeNull();
    expect(auth.equipes()).toEqual([]);
    expect(montar().auth.token()).toBeNull();
  });

  it('descarta os dados que chegam depois do logout', () => {
    localStorage.setItem('gestia.token', 't1');
    const { auth, http } = montar();
    auth.carregar().subscribe();
    auth.sair();
    http.expectOne(api('/me')).flush(MARINA);
    expect(auth.usuario()).toBeNull();
  });

  it('dá ao Admin todas as equipes da empresa, sem papel', () => {
    const { auth, http } = montar();
    entrar(auth, http, { ...MARINA, papelSistema: 'Admin', equipes: [] });
    http.expectOne(api('/equipes')).flush([{ id: 'e9', nome: 'Financeiro', totalMembros: 4 }]);

    expect(auth.equipes()).toEqual([
      { equipeId: 'e9', nome: 'Financeiro', papel: null, totalMembros: 4 },
    ]);
    expect(auth.papelNaEquipe()).toBeNull();
  });
});
