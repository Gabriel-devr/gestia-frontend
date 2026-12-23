import type { Routes } from '@angular/router';
import { PaginaProvisoria } from '@shared/ui/pagina-provisoria';

export const documentosRoutes: Routes = [
  { path: '', title: 'Documentos', component: PaginaProvisoria },
];
