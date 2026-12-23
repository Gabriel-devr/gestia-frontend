import type { Routes } from '@angular/router';
import { PaginaProvisoria } from '@shared/ui/pagina-provisoria';

export const acoesRoutes: Routes = [{ path: '', title: 'Ações', component: PaginaProvisoria }];

/** Junta as ações da pessoa em todas as equipes, por isso fica fora de `/equipes/:equipeId`. */
export const minhasAcoesRoutes: Routes = [
  {
    path: '',
    title: 'Minhas ações',
    loadComponent: () => import('./minhas-acoes/minhas-acoes').then((m) => m.MinhasAcoes),
  },
];
