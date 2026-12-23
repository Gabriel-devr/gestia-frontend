import type { Routes } from '@angular/router';
import { PainelDaEmpresa } from './painel-empresa';

export const painelEmpresaRoutes: Routes = [
  { path: '', title: 'Painel da empresa', component: PainelDaEmpresa },
];
