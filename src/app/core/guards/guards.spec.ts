import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { type NavigationBehaviorOptions, provideRouter, Router } from '@angular/router';
import { AuthService, type EquipeDaSessao } from '@core/auth/auth.service';
import type { PapelSistema } from '@core/models';
import { APOS_ENTRAR } from '@core/navegacao/sem-permissao';
import { of, throwError } from 'rxjs';
import { authGuard, inicioGuard, visitanteGuard } from './auth.guard';
import { papelEmAlgumaEquipeGuard, papelEquipeGuard } from './papel-equipe.guard';
import { papelSistemaGuard } from './papel-sistema.guard';

@Component({ template: '' })
class Vazia {}

const DIRIGE: EquipeDaSessao = { equipeId: 'dirige', nome: 'A', papel: 'Diretor', totalMembros: 2 };
const COLABORA: EquipeDaSessao = {
  equipeId: 'colabora',
  nome: 'B',
  papel: 'Colaborador',
  totalMembros: 2,
};

const component = Vazia;
const rotas = [
  { path: '', pathMatch: 'full' as const, component, canActivate: [inicioGuard] },
  { path: 'login', component, canActivate: [visitanteGuard] },
  { path: 'privada', component, canActivate: [authGuard] },
  { path: 'plataforma', component, canActivate: [papelSistemaGuard('SuperAdmin')] },
  { path: 'minhas-equipes', component, canActivate: [papelEmAlgumaEquipeGuard('Diretor')] },
  {
    path: 'equipes/:equipeId',
    children: [
      { path: 'decisoes', component, canActivate: [papelEquipeGuard(['Diretor'])] },
      {
        path: 'documentos',
        component,
        canActivate: [papelEquipeGuard(['Diretor'], { admin: true })],
      },
    ],
  },
  { path: '**', component },
];

function montar(papelSistema: PapelSistema | null, equipes: EquipeDaSessao[] = [], falha = false) {
  const selecionarEquipe = vi.fn();
  const usuario = papelSistema ? { papelSistema } : null;
  TestBed.configureTestingModule({
    providers: [
      provideRouter(rotas),
      {
        provide: AuthService,
        useValue: {
          carregar: () => (falha ? throwError(() => new Error('fora do ar')) : of(usuario)),
          token: signal(papelSistema ? 't' : null),
          papelSistema: signal(papelSistema),
          equipes: signal(equipes),
          equipeSelecionada: signal(equipes[0] ?? null),
          papelEm: (id: string) => equipes.find((e) => e.equipeId === id)?.papel ?? null,
          acessaEquipe: (id: string) => equipes.some((e) => e.equipeId === id),
          selecionarEquipe,
        },
      },
    ],
  });
  const router = TestBed.inject(Router);
  return {
    selecionarEquipe,
    abrir: async (url: string, extras?: NavigationBehaviorOptions) => {
      await router.navigateByUrl(url, extras);
      return router.url;
    },
  };
}

describe('guards', () => {
  it('sem sessão, vai ao login guardando o destino', async () => {
    expect(await montar(null).abrir('/privada')).toBe('/login?voltar=%2Fprivada');
  });

  it('com o servidor fora do ar, não derruba a sessão', async () => {
    expect(await montar('Usuario', [], true).abrir('/privada')).toBe('/indisponivel');
  });

  it('quem já entrou não volta ao login', async () => {
    expect(await montar('Admin').abrir('/login')).toBe('/empresa/painel');
  });

  it.each([
    ['SuperAdmin', [], '/plataforma/empresas'],
    ['Admin', [], '/empresa/painel'],
    ['Usuario', [DIRIGE], '/equipes/dirige/painel'],
    ['Usuario', [COLABORA], '/equipes/colabora/assistente'],
    ['Usuario', [], '/minhas-acoes'],
  ] as const)('a raiz leva %s à sua primeira tela', async (papel, equipes, destino) => {
    expect(await montar(papel, [...equipes]).abrir('/')).toBe(destino);
  });

  it('logo após entrar, um endereço que não serve à pessoa a leva ao próprio início', async () => {
    const { abrir } = montar('Usuario', [COLABORA]);
    const extras = { info: APOS_ENTRAR };
    expect(await abrir('/plataforma', extras)).toBe('/equipes/colabora/assistente');
    expect(await abrir('/equipes/colabora/decisoes', extras)).toBe('/equipes/colabora/assistente');
    expect(await abrir('/privada', extras)).toBe('/privada');
  });

  it('papelSistemaGuard separa a plataforma das empresas', async () => {
    expect(await montar('Admin').abrir('/plataforma')).toBe('/sem-permissao');
    TestBed.resetTestingModule();
    expect(await montar('SuperAdmin').abrir('/plataforma')).toBe('/plataforma');
  });

  it('papelEquipeGuard considera o papel na equipe da rota, não em outra', async () => {
    const { abrir, selecionarEquipe } = montar('Usuario', [DIRIGE, COLABORA]);
    expect(await abrir('/equipes/colabora/decisoes')).toBe('/sem-permissao');
    expect(selecionarEquipe).toHaveBeenLastCalledWith('colabora');
    expect(await abrir('/equipes/dirige/decisoes')).toBe('/equipes/dirige/decisoes');
    expect(selecionarEquipe).toHaveBeenLastCalledWith('dirige');
  });

  it('o Admin entra em Documentos da empresa, mas não em Decisões nem em outra empresa', async () => {
    const { abrir } = montar('Admin', [
      { equipeId: 'e1', nome: 'A', papel: null, totalMembros: 2 },
    ]);
    expect(await abrir('/equipes/e1/documentos')).toBe('/equipes/e1/documentos');
    expect(await abrir('/equipes/e1/decisoes')).toBe('/sem-permissao');
    expect(await abrir('/equipes/alheia/documentos')).toBe('/sem-permissao');
  });

  it('papelEmAlgumaEquipeGuard barra quem só colabora', async () => {
    expect(await montar('Usuario', [COLABORA]).abrir('/minhas-equipes')).toBe('/sem-permissao');
    TestBed.resetTestingModule();
    expect(await montar('Usuario', [COLABORA, DIRIGE]).abrir('/minhas-equipes')).toBe(
      '/minhas-equipes',
    );
  });
});
