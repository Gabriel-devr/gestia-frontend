import type { Routes } from '@angular/router';
import { papelEquipeGuard } from '@core/guards/papel-equipe.guard';

const daEquipe = papelEquipeGuard(['Diretor', 'Colaborador']);

export const decisoesRoutes: Routes = [
  {
    path: '',
    title: 'Decisões',
    canActivate: [papelEquipeGuard(['Diretor'])],
    loadComponent: () => import('./lista/decisoes-da-equipe').then((m) => m.DecisoesDaEquipe),
  },
  {
    path: 'nova',
    title: 'Propor decisão',
    canActivate: [daEquipe],
    loadComponent: () => import('./nova/propor-decisao').then((m) => m.ProporDecisao),
  },
  {
    path: ':decisaoId',
    title: 'Decisão',
    canActivate: [daEquipe],
    loadComponent: () => import('./detalhe/pagina-decisao').then((m) => m.PaginaDecisao),
  },
];

export const minhasDecisoesRoutes: Routes = [
  {
    path: '',
    title: 'Minhas decisões',
    canActivate: [daEquipe],
    loadComponent: () => import('./minhas-decisoes/minhas-decisoes').then((m) => m.MinhasDecisoes),
  },
];
