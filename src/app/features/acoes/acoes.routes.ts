import type { Routes } from '@angular/router';

export const acoesRoutes: Routes = [
  {
    path: '',
    title: 'Ações',
    loadComponent: () => import('./acoes-da-equipe/acoes-da-equipe').then((m) => m.AcoesDaEquipe),
  },
];

/** Junta as ações da pessoa em todas as equipes, por isso fica fora de `/equipes/:equipeId`. */
export const minhasAcoesRoutes: Routes = [
  {
    path: '',
    title: 'Minhas ações',
    loadComponent: () => import('./minhas-acoes/minhas-acoes').then((m) => m.MinhasAcoes),
  },
];
