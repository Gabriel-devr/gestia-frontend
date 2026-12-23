import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-indisponivel',
  imports: [RouterLink],
  template: `
    <h1>Serviço indisponível</h1>
    <p>Não foi possível falar com o servidor. Sua sessão continua aberta.</p>
    <a routerLink="/">Tentar de novo</a>
  `,
})
export class Indisponivel {}
