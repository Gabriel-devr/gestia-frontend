import { Component } from '@angular/core';
import { Esqueleto } from './esqueleto';

/** Mesma medida do `app-card-decisao` com título de duas linhas. */
@Component({
  selector: 'app-esqueleto-card-decisao',
  imports: [Esqueleto],
  template: `
    <span class="so-leitor" role="status">Carregando…</span>
    <div class="topo">
      <app-esqueleto [largura]="162" [altura]="24" [raio]="12" />
      <app-esqueleto [largura]="49" [altura]="10" />
    </div>
    <div class="titulo">
      <app-esqueleto [largura]="350" [altura]="16" />
      <app-esqueleto [largura]="80" [altura]="16" />
    </div>
    <div class="autor"><app-esqueleto [largura]="172" /></div>
    <div class="fontes">
      <app-esqueleto [largura]="18" [altura]="18" />
      <app-esqueleto [largura]="18" [altura]="18" />
      <app-esqueleto [largura]="87" [altura]="10" />
    </div>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding: 19px;
      border: 1px solid var(--cor-borda);
      border-radius: var(--raio-3);
      background: var(--cor-superficie);
    }

    .topo {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .titulo {
      display: grid;
      align-content: start;
      gap: 9px;
      height: 50px;
      padding-top: 4px;
    }

    .autor {
      height: 22px;
      padding-top: 5px;
    }

    .fontes {
      display: flex;
      align-items: center;
      gap: 6px;
    }
  `,
})
export class EsqueletoCardDecisao {}

/** Mesma medida do `app-card-metrica`. */
@Component({
  selector: 'app-esqueleto-card-metrica',
  imports: [Esqueleto],
  template: `
    <span class="so-leitor" role="status">Carregando…</span>
    <app-esqueleto [largura]="132" />
    <app-esqueleto [largura]="48" [altura]="32" />
    <app-esqueleto [largura]="114" />
  `,
  styles: `
    :host {
      display: grid;
      align-content: start;
      gap: 15px;
      min-height: 148px;
      padding: 22px 19px 19px;
      border: 1px solid var(--cor-borda);
      border-radius: var(--raio-3);
      background: var(--cor-superficie);
    }

    app-esqueleto:last-child {
      margin-top: 9px;
    }
  `,
})
export class EsqueletoCardMetrica {}
