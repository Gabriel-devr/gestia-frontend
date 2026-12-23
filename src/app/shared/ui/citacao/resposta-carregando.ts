import { Component, input } from '@angular/core';
import { Esqueleto } from '../estados/esqueleto';
import { Icone } from '../icone/icone';

/** Espera da resposta, na mesma medida dela com duas fontes. */
@Component({
  selector: 'app-resposta-carregando',
  imports: [Esqueleto, Icone],
  template: `
    <div class="resposta">
      <p role="status"><app-icone nome="carregando" [tamanho]="16" />{{ texto() }}</p>
      <app-esqueleto [largura]="560" [altura]="14" />
      <app-esqueleto [largura]="300" [altura]="14" />
    </div>
    <div class="fontes">
      <div class="titulo">
        <app-esqueleto [largura]="168" [altura]="14" />
        <app-esqueleto [largura]="95" [altura]="10" />
      </div>
      @for (i of [1, 2]; track i) {
        <div class="fonte">
          <app-esqueleto [largura]="18" [altura]="18" />
          <div class="linhas">
            <app-esqueleto style="margin-top: 4px" [largura]="260" [altura]="14" />
            <app-esqueleto style="margin-top: 9px" [largura]="170" [altura]="9" />
            <app-esqueleto style="margin-top: 14px" [largura]="170" />
            <app-esqueleto style="margin-top: 12px" [largura]="440" [altura]="18" />
            <app-esqueleto style="margin-top: 12px" [largura]="390" [altura]="18" />
            <div class="acoes">
              <app-esqueleto [largura]="132" />
              <app-esqueleto [largura]="128" />
            </div>
          </div>
        </div>
      }
    </div>
    <div class="rodape">
      <app-esqueleto [largura]="284" [altura]="40" [raio]="8" />
      <app-esqueleto [largura]="128" [altura]="40" [raio]="8" />
    </div>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: 20px;
      padding: 23px 23px 19px;
      border: 1px solid var(--cor-borda);
      border-radius: var(--raio-3);
      background: var(--cor-superficie);
    }

    .resposta {
      display: grid;
      gap: 12px;
      padding-bottom: 7px;
    }

    p {
      display: flex;
      align-items: center;
      gap: 8px;
      color: var(--cor-texto-secundario);

      app-icone {
        color: var(--cor-tinta);
      }
    }

    .fontes {
      display: grid;
      gap: 12px;
    }

    .titulo {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 24px;
    }

    .fonte {
      display: flex;
      gap: 12px;
      height: 217px;
      padding: 20px 24px;
      border-radius: var(--raio-3);
      background: var(--cor-papel);
      box-shadow: inset 0 0 0 1px var(--cor-papel-borda);
    }

    .linhas {
      flex: 1;
      min-width: 0;
    }

    .acoes {
      display: flex;
      gap: 20px;
      margin-top: 19px;
    }

    .rodape {
      display: flex;
      gap: 8px;
      padding-top: 20px;
      border-top: 1px solid var(--cor-borda);
    }
  `,
})
export class RespostaCarregando {
  /** "Procurando nos 14 documentos vigentes do Jurídico…" */
  readonly texto = input.required<string>();
}
