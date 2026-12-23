import type { Routes } from '@angular/router';

export const painelEquipeRoutes: Routes = [
  {
    path: '',
    title: 'Painel da equipe',
    loadComponent: () => import('./painel-equipe').then((m) => m.PainelDaEquipe),
  },
];
