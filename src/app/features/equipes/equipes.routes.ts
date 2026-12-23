import type { Routes } from '@angular/router';
import { papelEquipeGuard } from '@core/guards/papel-equipe.guard';
import { PaginaProvisoria } from '@shared/ui/pagina-provisoria';

/** Usadas em `/empresa/equipes` (Admin) e em `/minhas-equipes` (Diretor). */
export const equipesRoutes: Routes = [
  { path: '', title: 'Equipes', component: PaginaProvisoria },
  {
    path: ':equipeId',
    title: 'Equipe',
    canActivate: [papelEquipeGuard(['Diretor'], { admin: true })],
    component: PaginaProvisoria,
  },
];
