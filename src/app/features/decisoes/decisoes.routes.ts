import type { Routes } from '@angular/router';
import { papelEquipeGuard } from '@core/guards/papel-equipe.guard';
import { PaginaProvisoria } from '@shared/ui/pagina-provisoria';

const daEquipe = papelEquipeGuard(['Diretor', 'Colaborador']);

export const decisoesRoutes: Routes = [
  {
    path: '',
    title: 'Decisões',
    canActivate: [papelEquipeGuard(['Diretor'])],
    component: PaginaProvisoria,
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
    loadComponent: () => import('./detalhe/detalhe-decisao').then((m) => m.DetalheDecisao),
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
