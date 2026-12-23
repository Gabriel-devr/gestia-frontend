import type { Routes } from '@angular/router';

export const relatoriosRoutes: Routes = [
  {
    path: '',
    title: 'Relatórios',
    loadComponent: () => import('./lista/lista-relatorios').then((m) => m.ListaRelatorios),
  },
  {
    path: 'novo',
    title: 'Gerando relatório',
    loadComponent: () => import('./aberto/relatorio-aberto').then((m) => m.RelatorioAberto),
  },
  {
    path: ':relatorioId',
    title: 'Relatório',
    loadComponent: () => import('./aberto/relatorio-aberto').then((m) => m.RelatorioAberto),
  },
];
