import type { Routes } from '@angular/router';
import { PaginaProvisoria } from '@shared/ui/pagina-provisoria';

export const painelEquipeRoutes: Routes = [
  { path: '', title: 'Painel da equipe', component: PaginaProvisoria },
];
