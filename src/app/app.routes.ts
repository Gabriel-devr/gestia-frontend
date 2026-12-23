import { inject } from '@angular/core';
import type { Routes } from '@angular/router';
import { AuthService } from '@core/auth/auth.service';
import { authGuard, inicioGuard } from '@core/guards/auth.guard';
import { papelEmAlgumaEquipeGuard, papelEquipeGuard } from '@core/guards/papel-equipe.guard';
import { papelSistemaGuard } from '@core/guards/papel-sistema.guard';
import { sessaoAtualizadaGuard } from '@core/guards/sessao-atualizada.guard';

declare const ngDevMode: unknown;

// No build de produção `ngDevMode` vale `false`, e a página nem entra no pacote.
const rotasDeDesenvolvimento: Routes = ngDevMode
  ? [
      {
        path: '_design',
        title: 'Design system',
        loadComponent: () => import('@features/design/design').then((m) => m.Design),
      },
    ]
  : [];

const naoEncontrada = () => import('@layout/paginas/nao-encontrada').then((m) => m.NaoEncontrada);

export const routes: Routes = [
  ...rotasDeDesenvolvimento,
  { path: '', pathMatch: 'full', canActivate: [inicioGuard], children: [] },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('@layout/shell/shell').then((m) => m.Shell),
    children: [
      {
        path: 'plataforma/empresas',
        canActivate: [papelSistemaGuard('SuperAdmin')],
        loadChildren: () =>
          import('@features/plataforma/plataforma.routes').then((m) => m.plataformaRoutes),
      },
      {
        path: 'empresa',
        canActivate: [papelSistemaGuard('Admin')],
        children: [
          {
            path: 'boas-vindas',
            title: 'Boas-vindas',
            loadComponent: () =>
              import('@features/acesso/boas-vindas/boas-vindas').then((m) => m.BoasVindas),
          },
          {
            path: 'painel',
            loadChildren: () =>
              import('@features/painel-empresa/painel-empresa.routes').then(
                (m) => m.painelEmpresaRoutes,
              ),
          },
          {
            path: 'equipes',
            loadChildren: () =>
              import('@features/equipes/equipes.routes').then((m) => m.equipesRoutes),
          },
          {
            path: 'usuarios',
            loadChildren: () =>
              import('@features/usuarios/usuarios.routes').then((m) => m.usuariosRoutes),
          },
        ],
      },
      {
        path: 'minhas-equipes',
        canActivate: [papelEmAlgumaEquipeGuard('Diretor')],
        loadChildren: () =>
          import('@features/equipes/equipes.routes').then((m) => m.minhasEquipesRoutes),
      },
      {
        path: 'minhas-acoes',
        canActivate: [papelSistemaGuard('Usuario')],
        loadChildren: () => import('@features/acoes/acoes.routes').then((m) => m.minhasAcoesRoutes),
      },
      {
        path: 'equipes/:equipeId',
        children: [
          {
            path: 'painel',
            canActivate: [papelEquipeGuard(['Diretor'])],
            loadChildren: () =>
              import('@features/painel-equipe/painel-equipe.routes').then(
                (m) => m.painelEquipeRoutes,
              ),
          },
          {
            path: 'documentos',
            canActivate: [papelEquipeGuard(['Diretor'], { admin: true })],
            loadChildren: () =>
              import('@features/documentos/documentos.routes').then((m) => m.documentosRoutes),
          },
          {
            path: 'assistente',
            canActivate: [papelEquipeGuard(['Diretor', 'Colaborador'])],
            loadChildren: () =>
              import('@features/assistente/assistente.routes').then((m) => m.assistenteRoutes),
          },
          {
            // Cada tela de decisões tem o seu próprio guard, no arquivo de rotas do módulo.
            path: 'decisoes',
            loadChildren: () =>
              import('@features/decisoes/decisoes.routes').then((m) => m.decisoesRoutes),
          },
          {
            path: 'minhas-decisoes',
            loadChildren: () =>
              import('@features/decisoes/decisoes.routes').then((m) => m.minhasDecisoesRoutes),
          },
          {
            path: 'acoes',
            canActivate: [papelEquipeGuard(['Diretor'])],
            loadChildren: () => import('@features/acoes/acoes.routes').then((m) => m.acoesRoutes),
          },
          {
            path: 'relatorios',
            canActivate: [papelEquipeGuard(['Diretor'])],
            loadChildren: () =>
              import('@features/relatorios/relatorios.routes').then((m) => m.relatoriosRoutes),
          },
        ],
      },
      {
        path: 'sem-permissao',
        title: 'Sem permissão',
        canActivate: [sessaoAtualizadaGuard],
        loadComponent: () => import('@layout/paginas/sem-permissao').then((m) => m.SemPermissao),
      },
    ],
  },
  {
    path: '',
    loadChildren: () => import('@features/acesso/acesso.routes').then((m) => m.acessoRoutes),
  },
  {
    // Quem entrou vê o aviso dentro da moldura, com o menu à mão.
    path: '',
    canMatch: [() => !!inject(AuthService).token()],
    canActivate: [authGuard],
    loadComponent: () => import('@layout/shell/shell').then((m) => m.Shell),
    children: [{ path: '**', title: 'Página não encontrada', loadComponent: naoEncontrada }],
  },
  {
    path: 'indisponivel',
    title: 'Serviço indisponível',
    loadComponent: () => import('@layout/paginas/indisponivel').then((m) => m.Indisponivel),
  },
  {
    path: '**',
    title: 'Página não encontrada',
    loadComponent: naoEncontrada,
  },
];
