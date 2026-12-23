import type { Routes } from '@angular/router';

export const assistenteRoutes: Routes = [
  {
    path: '',
    title: 'Assistente',
    // O histórico encosta no menu e vai até o fim da tela.
    data: { semMargem: true },
    loadComponent: () => import('./assistente').then((m) => m.Assistente),
  },
];
