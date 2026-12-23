import type { Routes } from '@angular/router';
import { visitanteGuard } from '@core/guards/auth.guard';
import { PaginaProvisoria } from '@shared/ui/pagina-provisoria';

export const acessoRoutes: Routes = [
  { path: 'login', title: 'Entrar', canActivate: [visitanteGuard], component: PaginaProvisoria },
  {
    path: 'cadastro',
    title: 'Criar conta',
    canActivate: [visitanteGuard],
    component: PaginaProvisoria,
  },
  {
    path: 'esqueci-senha',
    title: 'Esqueci a senha',
    canActivate: [visitanteGuard],
    component: PaginaProvisoria,
  },
  // Sem visitanteGuard: o link pode ser aberto num navegador com outra sessão ativa.
  { path: 'redefinir-senha', title: 'Redefinir senha', component: PaginaProvisoria },
];
