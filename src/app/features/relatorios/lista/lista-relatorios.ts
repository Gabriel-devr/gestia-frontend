import { Component, computed, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import type { GerarRelatorio, Id, RelatorioResumo } from '@core/models';
import { Botao } from '@shared/ui/botao/botao';
import { CabecalhoPagina } from '@shared/ui/cabecalho/cabecalho-pagina';
import { Dialogos } from '@shared/ui/dialogo/dialogos';
import { Esqueleto } from '@shared/ui/estados/esqueleto';
import { EstadoErro } from '@shared/ui/estados/estado-erro';
import { EstadoVazio } from '@shared/ui/estados/estado-vazio';
import { Icone } from '@shared/ui/icone/icone';
import { dataCurta } from '@shared/util/tempo';
import { RelatoriosService } from '../data-access/relatorios.service';
import { EscolherPeriodo } from '../gerar/escolher-periodo';
import { porExtenso, tituloNaLista } from '../periodo';

/** Relatórios já gerados, do mais recente ao mais antigo. */
@Component({
  selector: 'app-lista-relatorios',
  imports: [Botao, CabecalhoPagina, Esqueleto, EstadoErro, EstadoVazio, Icone, RouterLink],
  templateUrl: './lista-relatorios.html',
  styleUrl: './lista-relatorios.scss',
})
export class ListaRelatorios {
  private readonly service = inject(RelatoriosService);
  private readonly dialogos = inject(Dialogos);
  private readonly router = inject(Router);

  readonly equipeId = input.required<Id>();

  protected readonly relatorios = rxResource({
    params: () => this.equipeId(),
    stream: ({ params: equipeId }) => this.service.listar(equipeId),
  });
  protected readonly falhou = computed(
    () => !!this.relatorios.error() && !this.relatorios.isLoading(),
  );
  protected readonly vazio = computed(
    () =>
      this.relatorios.hasValue() && !this.relatorios.isLoading() && !this.relatorios.value().length,
  );

  protected readonly titulo = tituloNaLista;

  protected detalhe(relatorio: RelatorioResumo): string {
    const { equipeNome, geradoPor, criadoEm } = relatorio;
    return `${equipeNome} · ${porExtenso(relatorio)} · Gerado por ${geradoPor.nome} em ${dataCurta(criadoEm)}`;
  }

  protected gerar(): void {
    this.dialogos
      .abrir<EscolherPeriodo, GerarRelatorio>(EscolherPeriodo)
      .afterClosed()
      .subscribe((periodo) => {
        if (!periodo) return;
        // O período vai no estado, não no endereço: um link compartilhado não gera relatório.
        void this.router.navigate(['/equipes', this.equipeId(), 'relatorios', 'novo'], {
          state: { periodo },
        });
      });
  }
}
