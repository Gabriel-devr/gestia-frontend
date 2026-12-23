import type { Routes } from '@angular/router';
import { visitanteGuard } from '@core/guards/auth.guard';
import { PaginaProvisoria } from '@shared/ui/pagina-provisoria';

const login = () => import('./login/login').then((m) => m.Login);

export const acessoRoutes: Routes = [
  { path: 'login', title: 'Entrar', canActivate: [visitanteGuard], loadComponent: login },
  {
    // Quem opera a plataforma não cria empresa nem recupera a senha pelo site.
    path: 'plataforma/login',
    title: 'Entrar na plataforma',
    data: { plataforma: true },
    canActivate: [visitanteGuard],
    loadComponent: login,
  },
  {
    path: 'cadastro',
    title: 'Criar conta',
    canActivate: [visitanteGuard],
    loadComponent: () => import('./cadastro/cadastro').then((m) => m.Cadastro),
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
