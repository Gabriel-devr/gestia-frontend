import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-nao-encontrada',
  imports: [RouterLink],
  template: `
    <h1>Página não encontrada</h1>
    <p>O endereço pode ter mudado ou não existir.</p>
    <a routerLink="/">Voltar ao início</a>
  `,
})
export class NaoEncontrada {}
