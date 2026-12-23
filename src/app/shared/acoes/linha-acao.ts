import { booleanAttribute, Component, computed, input } from '@angular/core';
import type { Acao } from '@core/models';
import { Avatar } from '@shared/ui/avatar/avatar';
import { dataCurta } from '@shared/util/tempo';
import { estaAtrasada, estaEmAberto, explicarPrazo } from './prazo';

/**
 * Ação numa lista: o que fazer, de onde veio e até quando. O conteúdo projetado é o status. Com
 * `comPessoas`, mostra também quem cuida dela e quem a criou.
 */
@Component({
  selector: 'app-linha-acao',
  imports: [Avatar],
  template: `
    <div class="texto">
      <h3 [attr.aria-level]="nivel()" [class.encerrada]="!emAberto()">{{ acao().titulo }}</h3>
      <p>{{ origem() }}</p>
    </div>
    @if (comPessoas()) {
      <div class="pessoas">
        <app-avatar [nome]="acao().responsavel.nome" [tamanho]="28" />
        <div>
          <p class="data">
            <span class="so-leitor">Responsável: </span>{{ acao().responsavel.nome }}
          </p>
          <p>Criada por {{ acao().criadaPor.nome }}</p>
        </div>
      </div>
    }
    <div class="prazo" [class.atrasada]="atrasada()">
      <p class="data"><span class="so-leitor">Prazo: </span>{{ data() }}</p>
      <p>{{ explicacao() }}</p>
    </div>
    <div class="status"><ng-content /></div>
  `,
  styles: `
    :host {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 152px 176px;
      gap: 24px;
      min-height: 73px;
      padding: 16px 16px 16px 24px;
      background: var(--cor-superficie);
    }

    :host(.com-pessoas) {
      grid-template-columns: minmax(0, 1fr) 180px 152px 176px;
    }

    .pessoas {
      display: flex;
      gap: 8px;

      > app-avatar {
        margin-top: 6px;
      }

      > div {
        min-width: 0;
        overflow-wrap: break-word;
      }
    }

    h3 {
      font: var(--tipo-corpo-destaque);
      transition: color 160ms ease-out;
    }

    .encerrada {
      color: var(--cor-texto-secundario);
    }

    .texto {
      min-width: 0;
      overflow-wrap: break-word;
    }

    p {
      margin-top: 2px;
      color: var(--cor-texto-secundario);
      font: var(--tipo-legenda);
    }

    .data {
      margin-top: 0;
      color: var(--cor-tinta);
      font: var(--tipo-corpo);
    }

    .atrasada > p {
      color: var(--cor-erro);
    }
  `,
  host: { '[class.com-pessoas]': 'comPessoas()' },
})
export class LinhaAcao {
  readonly acao = input.required<Acao>();
  /** Nível do título para o leitor de tela. Use 2 quando a lista vem direto abaixo do `h1`. */
  readonly nivel = input<2 | 3>(3);
  readonly comPessoas = input(false, { transform: booleanAttribute });

  protected readonly emAberto = computed(() => estaEmAberto(this.acao()));
  protected readonly atrasada = computed(() => estaAtrasada(this.acao()));
  protected readonly data = computed(() => dataCurta(this.acao().prazo));
  protected readonly explicacao = computed(() => explicarPrazo(this.acao()));
  protected readonly origem = computed(() => {
    const { equipeNome, decisao } = this.acao();
    return `${equipeNome} · ${decisao ? `Decisão: ${decisao.titulo}` : 'Ação avulsa'}`;
  });
}
