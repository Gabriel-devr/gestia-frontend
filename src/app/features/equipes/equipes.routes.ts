import type { Routes } from '@angular/router';
import { papelEquipeGuard } from '@core/guards/papel-equipe.guard';
import { DetalheEquipe } from './detalhe/detalhe-equipe';
import { ListaEquipes } from './lista/lista-equipes';

/** Admin, em `/empresa/equipes`: todas as equipes da empresa. */
export const equipesRoutes: Routes = [
  { path: '', title: 'Equipes', component: ListaEquipes },
  {
    path: ':equipeId',
    title: 'Equipe',
    canActivate: [papelEquipeGuard([], { admin: true })],
    component: DetalheEquipe,
  },
];

/** Diretor, em `/minhas-equipes`: só as que dirige. As telas são as mesmas, com outras ações. */
export const minhasEquipesRoutes: Routes = [
  { path: '', title: 'Equipes', component: ListaEquipes, data: { daDirecao: true } },
  {
    path: ':equipeId',
    title: 'Equipe',
    canActivate: [papelEquipeGuard(['Diretor'])],
    component: DetalheEquipe,
    data: { daDirecao: true },
  },
];
