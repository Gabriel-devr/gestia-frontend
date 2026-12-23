import type { Routes } from '@angular/router';
import { PaginaProvisoria } from '@shared/ui/pagina-provisoria';

export const relatoriosRoutes: Routes = [
  { path: '', title: 'Relatórios', component: PaginaProvisoria },
];
