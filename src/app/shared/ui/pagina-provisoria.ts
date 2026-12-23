import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';

/** Ocupa a rota até a tela definitiva existir. Apague quando a última for trocada. */
@Component({
  selector: 'app-pagina-provisoria',
  template: `
    <h1>{{ titulo() }}</h1>
    <p>Esta tela ainda não foi construída.</p>
  `,
})
export class PaginaProvisoria {
  protected readonly titulo = toSignal(inject(ActivatedRoute).title);
}
