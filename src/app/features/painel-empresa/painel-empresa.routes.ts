import type { Routes } from '@angular/router';
import { PaginaProvisoria } from '@shared/ui/pagina-provisoria';

export const painelEmpresaRoutes: Routes = [
  { path: '', title: 'Painel da empresa', component: PaginaProvisoria },
];
