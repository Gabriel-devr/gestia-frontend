import type { Routes } from '@angular/router';
import { PaginaProvisoria } from '@shared/ui/pagina-provisoria';

export const plataformaRoutes: Routes = [
  { path: '', title: 'Empresas', component: PaginaProvisoria },
];
