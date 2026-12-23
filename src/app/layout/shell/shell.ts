import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

/** Moldura das telas de quem entrou. O menu e a barra superior chegam com o design system. */
@Component({
  selector: 'app-shell',
  imports: [RouterOutlet],
  template: `
    <main>
      <router-outlet />
    </main>
  `,
})
export class Shell {}
