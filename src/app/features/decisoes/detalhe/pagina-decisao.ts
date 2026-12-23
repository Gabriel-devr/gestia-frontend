import { Component, computed, inject, input } from '@angular/core';
import { AuthService } from '@core/auth/auth.service';
import type { Id } from '@core/models';
import { AvaliarDecisao } from '../avaliacao/avaliar-decisao';
import { DetalheDecisao } from './detalhe-decisao';

/** O mesmo endereço serve a quem avalia e a quem propôs; o papel na equipe diz qual tela abrir. */
@Component({
  selector: 'app-pagina-decisao',
  imports: [AvaliarDecisao, DetalheDecisao],
  template: `
    @if (dirige()) {
      <app-avaliar-decisao [equipeId]="equipeId()" [decisaoId]="decisaoId()" />
    } @else {
      <app-detalhe-decisao [equipeId]="equipeId()" [decisaoId]="decisaoId()" />
    }
  `,
})
export class PaginaDecisao {
  private readonly auth = inject(AuthService);

  readonly equipeId = input.required<Id>();
  readonly decisaoId = input.required<Id>();

  protected readonly dirige = computed(() => this.auth.papelEm(this.equipeId()) === 'Diretor');
}
