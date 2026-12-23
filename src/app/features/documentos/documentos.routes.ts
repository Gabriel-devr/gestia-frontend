import type { Routes } from '@angular/router';

export const documentosRoutes: Routes = [
  {
    path: '',
    title: 'Documentos',
    loadComponent: () => import('./lista/documentos').then((m) => m.Documentos),
  },
];
