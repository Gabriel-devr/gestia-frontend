import { Location, NgTemplateOutlet } from '@angular/common';
import type { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, effect, inject, input, linkedSignal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { lerProblema } from '@core/http/problema';
import type { GerarRelatorio, Id, Relatorio } from '@core/models';
import { AbrirDocumentoService } from '@shared/data-access/abrir-documento.service';
import { Botao } from '@shared/ui/botao/botao';
import { LinkVoltar } from '@shared/ui/cabecalho/link-voltar';
import { type Fonte, numerarFontes } from '@shared/ui/citacao/fonte';
import { FonteVinculada } from '@shared/ui/citacao/fonte-vinculada';
import { Marcador } from '@shared/ui/citacao/marcador';
import { PainelTrecho } from '@shared/ui/citacao/painel-trecho';
import { EstadoErro } from '@shared/ui/estados/estado-erro';
import { Icone } from '@shared/ui/icone/icone';
import { dataCurta, horaCurta } from '@shared/util/tempo';
import { contar } from '@shared/util/texto';
import { EMPTY, of } from 'rxjs';
import { RelatoriosService } from '../data-access/relatorios.service';
import { lerMarkdown } from '../markdown';
import { porExtenso, tituloDoRelatorio } from '../periodo';
import { RelatorioCarregando } from './relatorio-carregando';

/** O que a navegação traz: o período a gerar ou o relatório que acabou de ficar pronto. */
interface EstadoDaNavegacao {
  periodo?: GerarRelatorio;
  relatorio?: Relatorio;
}

/**
 * Um relatório, com os números do período e as fontes. Em `/relatorios/novo`, pede a geração e
 * troca o endereço pelo do relatório quando ele fica pronto.
 */
@Component({
  selector: 'app-relatorio-aberto',
  imports: [
    Botao,
    EstadoErro,
    FonteVinculada,
    Icone,
    LinkVoltar,
    Marcador,
    NgTemplateOutlet,
    PainelTrecho,
    RelatorioCarregando,
  ],
  templateUrl: './relatorio-aberto.html',
  styleUrl: './relatorio-aberto.scss',
})
export class RelatorioAberto {
  private readonly service = inject(RelatoriosService);
  private readonly documentos = inject(AbrirDocumentoService);
  private readonly router = inject(Router);
  private readonly navegacao = (inject(Location).getState() ?? {}) as EstadoDaNavegacao;

  readonly equipeId = input.required<Id>();
  /** Ausente enquanto o relatório está sendo gerado. */
  readonly relatorioId = input<Id>();

  protected readonly resposta = rxResource({
    params: () => ({ equipeId: this.equipeId(), id: this.relatorioId() }),
    stream: ({ params: { equipeId, id } }) => {
      const { periodo, relatorio } = this.navegacao;
      if (id) return relatorio?.id === id ? of(relatorio) : this.service.obter(equipeId, id);
      return periodo ? this.service.gerar(equipeId, periodo) : EMPTY;
    },
  });
  protected readonly relatorio = computed(() =>
    this.resposta.hasValue() ? this.resposta.value() : null,
  );
  protected readonly gerando = computed(() => !this.relatorioId());

  private readonly periodo = computed(() => this.relatorio() ?? this.navegacao.periodo);
  protected readonly titulo = computed(() => {
    const periodo = this.periodo();
    return periodo ? tituloDoRelatorio(periodo) : null;
  });
  protected readonly detalhe = computed(() => {
    const periodo = this.periodo();
    const relatorio = this.relatorio();
    if (!periodo) return '';
    if (!relatorio) return porExtenso(periodo);
    const { equipeNome, geradoPor, criadoEm } = relatorio;
    return `${equipeNome} · ${porExtenso(periodo)} · Gerado por ${geradoPor.nome} em ${dataCurta(criadoEm)}, às ${horaCurta(criadoEm)}`;
  });

  protected readonly fontes = computed(() => numerarFontes(this.relatorio()?.fontes ?? []));
  protected readonly tituloDasFontes = computed(() => {
    const total = this.fontes().length;
    return total ? contar(total, 'fonte citada', 'fontes citadas') : 'Nenhuma fonte citada';
  });
  protected readonly secoes = computed(() =>
    lerMarkdown(
      this.relatorio()?.conteudoMarkdown ?? '',
      this.fontes().map(({ ordem }) => ordem),
    ),
  );
  protected readonly numeros = computed(() => {
    const numeros = this.relatorio()?.numeros;
    if (!numeros) return [];
    return [
      { rotulo: 'Decisões propostas', valor: numeros.decisoesPropostas },
      { rotulo: 'Decisões aprovadas', valor: numeros.decisoesAprovadas },
      { rotulo: 'Decisões aguardando', valor: numeros.decisoesAguardando },
      { rotulo: 'Ações concluídas', valor: `${numeros.acoesConcluidas} de ${numeros.acoes}` },
      { rotulo: 'Ações atrasadas', valor: numeros.acoesAtrasadas },
      { rotulo: 'Documentos enviados', valor: numeros.documentosEnviados },
    ];
  });
  protected readonly trecho = linkedSignal<Relatorio | null, number | null>({
    source: this.relatorio,
    computation: () => null,
  });

  protected readonly naoExiste = computed(() => this.statusDoErro() === 404);
  /** A API recusou o período; tentar de novo com ele daria no mesmo. */
  protected readonly recusado = computed(() => {
    if (this.statusDoErro() !== 400) return null;
    const { errors, detail, title } = lerProblema(this.resposta.error());
    return Object.values(errors ?? {})[0]?.[0] ?? detail ?? title;
  });

  constructor() {
    // Endereço aberto direto, sem período: não há o que gerar.
    effect(() => {
      if (this.gerando() && !this.navegacao.periodo) this.irPara([], {});
    });
    effect(() => {
      const relatorio = this.relatorio();
      if (this.gerando() && relatorio) this.irPara([relatorio.id], { relatorio });
    });
  }

  protected abrirDocumento(fonte: Fonte): void {
    this.documentos.abrir(this.equipeId(), fonte);
  }

  private irPara(partes: Id[], state: EstadoDaNavegacao): void {
    void this.router.navigate(['/equipes', this.equipeId(), 'relatorios', ...partes], {
      replaceUrl: true,
      state,
    });
  }

  private statusDoErro(): number | undefined {
    return (this.resposta.error() as Partial<HttpErrorResponse> | undefined)?.status;
  }
}
