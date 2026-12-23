import {
  afterNextRender,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  Injector,
  signal,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import type { Id, TrechoFonte } from '@core/models';
import { Botao } from '@shared/ui/botao/botao';
import { CaixaSelecao } from '@shared/ui/caixa-selecao/caixa-selecao';
import { Campo } from '@shared/ui/campo/campo';
import { Entrada } from '@shared/ui/campo/entrada';
import { Dialogo } from '@shared/ui/dialogo/dialogo';
import { Dica } from '@shared/ui/dica/dica';
import { Esqueleto } from '@shared/ui/estados/esqueleto';
import { DecisoesService } from '../data-access/decisoes.service';
import { agruparTrechos, buscarTrechos } from './trechos';

export interface DadosAdicionarFonte {
  equipeId: Id;
  equipe: string;
  usuarioId: Id;
  /** `trechoId` do que a decisão já tem. */
  vinculados: Id[];
}

/** Escolha entre os trechos que o assistente já citou para a pessoa. Fecha com os escolhidos. */
@Component({
  selector: 'app-adicionar-fonte',
  imports: [Botao, CaixaSelecao, Campo, Dialogo, Dica, Entrada, Esqueleto, FormsModule],
  templateUrl: './adicionar-fonte.html',
  styleUrl: './adicionar-fonte.scss',
})
export class AdicionarFonte {
  private readonly service = inject(DecisoesService);
  protected readonly ref = inject<MatDialogRef<AdicionarFonte, TrechoFonte[]>>(MatDialogRef);
  protected readonly dados = inject<DadosAdicionarFonte>(MAT_DIALOG_DATA);

  protected readonly consultas = rxResource({
    stream: () => this.service.consultasComFontes(this.dados.equipeId),
  });
  /** O Diretor recebe as perguntas da equipe toda; aqui só entram as próprias. */
  private readonly disponiveis = computed(() => {
    const consultas = this.consultas.hasValue() ? this.consultas.value() : [];
    const minhas = consultas.filter(({ usuario }) => usuario.id === this.dados.usuarioId);
    return agruparTrechos(minhas, this.dados.vinculados);
  });
  protected readonly vazio = computed(() => this.disponiveis().length === 0);
  protected readonly busca = signal('');
  protected readonly grupos = computed(() => buscarTrechos(this.disponiveis(), this.busca()));

  /** Continua valendo para o que a busca esconder. */
  protected readonly escolhidos = signal<readonly TrechoFonte[]>([]);
  protected readonly rotulo = computed(() => {
    const total = this.escolhidos().length;
    return total > 1
      ? `Adicionar ${total} fontes`
      : total
        ? 'Adicionar 1 fonte'
        : 'Adicionar fonte';
  });

  constructor() {
    const elemento = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const injector = inject(Injector);
    // A busca só existe depois da carga. O foco vai para ela se a pessoa ainda não agiu.
    effect(() => {
      if (this.vazio()) return;
      afterNextRender(
        () => {
          if (!elemento.contains(document.activeElement)) elemento.querySelector('input')?.focus();
        },
        { injector },
      );
    });
  }

  protected escolhido({ trechoId }: TrechoFonte): boolean {
    return this.escolhidos().some((trecho) => trecho.trechoId === trechoId);
  }

  protected alternar(trecho: TrechoFonte): void {
    this.escolhidos.update((atuais) =>
      this.escolhido(trecho)
        ? atuais.filter(({ trechoId }) => trechoId !== trecho.trechoId)
        : [...atuais, trecho],
    );
  }

  protected adicionar(): void {
    if (this.escolhidos().length) this.ref.close([...this.escolhidos()]);
  }
}
