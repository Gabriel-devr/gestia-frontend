import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-sem-permissao',
  imports: [RouterLink],
  template: `
    <h1>Sem permissão</h1>
    <p>Seu papel não dá acesso a esta página.</p>
    <a routerLink="/">Voltar ao início</a>
  `,
})
export class SemPermissao {}
