import type { Routes } from '@angular/router';

export const assistenteRoutes: Routes = [
  {
    path: '',
    title: 'Assistente',
    loadComponent: () => import('./assistente').then((m) => m.Assistente),
  },
];
