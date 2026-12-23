import { Clipboard } from '@angular/cdk/clipboard';
import {
  afterNextRender,
  Component,
  computed,
  type ElementRef,
  inject,
  Injector,
  input,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '@core/auth/auth.service';
import { nomeDaEquipe } from '@core/auth/nome-da-equipe';
import type { Consulta, Id } from '@core/models';
import { NotificacaoService } from '@core/notificacoes/notificacao.service';
import { AbrirDocumentoService } from '@shared/data-access/abrir-documento.service';
import { Botao } from '@shared/ui/botao/botao';
import type { Fonte } from '@shared/ui/citacao/fonte';
import { PainelTrecho } from '@shared/ui/citacao/painel-trecho';
import { RespostaCarregando } from '@shared/ui/citacao/resposta-carregando';
import { RespostaComFontes } from '@shared/ui/citacao/resposta-com-fontes';
import { SemEvidencia } from '@shared/ui/citacao/sem-evidencia';
import { Esqueleto } from '@shared/ui/estados/esqueleto';
import { EstadoErro } from '@shared/ui/estados/estado-erro';
import { Icone } from '@shared/ui/icone/icone';
import { acomodar } from '@shared/util/acomodar';
import { enquantoNaTela } from '@shared/util/enquanto-na-tela';
import { quando } from '@shared/util/tempo';
import { CampoPergunta } from './componentes/campo-pergunta';
import { PainelHistorico } from './componentes/painel-historico';
import { AssistenteService } from './data-access/assistente.service';
import { textoParaCopiar } from './historico';

/** Pergunta que ainda não virou resposta. */
interface Envio {
  pergunta: string;
  em: string;
  falhou: boolean;
}

/**
 * Pergunta, resposta com fontes e histórico. A resposta aberta fica na URL (`?consulta=id`), para
 * o voltar do navegador e o "Voltar para a resposta" funcionarem.
 */
@Component({
  selector: 'app-assistente',
  imports: [
    Botao,
    CampoPergunta,
    Esqueleto,
    EstadoErro,
    Icone,
    PainelHistorico,
    PainelTrecho,
    RespostaCarregando,
    RespostaComFontes,
    RouterLink,
    SemEvidencia,
  ],
  templateUrl: './assistente.html',
  styleUrl: './assistente.scss',
  host: { '[class.com-trecho]': 'trecho() !== null' },
})
export class Assistente {
  private readonly service = inject(AssistenteService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly notificacao = inject(NotificacaoService);
  private readonly clipboard = inject(Clipboard);
  private readonly documentos = inject(AbrirDocumentoService);
  private readonly injector = inject(Injector);
  private readonly seAindaAqui = enquantoNaTela();

  readonly equipeId = input.required<Id>();
  /** Resposta aberta, vinda da URL. */
  readonly consulta = input<Id>();

  private readonly titulo = viewChild<ElementRef<HTMLElement>>('titulo');
  private readonly coluna = viewChild<ElementRef<HTMLElement>>('coluna');
  private readonly campo = viewChild(CampoPergunta);
  private readonly abrirHistorico = viewChild<ElementRef<HTMLElement>>('abrirHistorico');

  protected readonly ehDiretor = computed(() => this.auth.papelEm(this.equipeId()) === 'Diretor');
  protected readonly equipe = computed(() => nomeDaEquipe(this.auth, this.equipeId()));

  protected readonly historico = rxResource({
    params: () => this.equipeId(),
    stream: ({ params }) => this.service.historico(params),
  });
  protected readonly perguntas = computed(() =>
    this.historico.hasValue() ? this.historico.value() : [],
  );
  protected readonly situacaoDoHistorico = computed(() => {
    if (this.historico.isLoading()) return 'carregando';
    return this.historico.error() ? 'erro' : 'pronto';
  });
  protected readonly sugestoes = rxResource({
    params: () => this.equipeId(),
    stream: ({ params }) => this.service.sugestoes(params),
  });
  private readonly total = rxResource({
    params: () => this.equipeId(),
    stream: ({ params }) => this.service.totalDeDocumentos(params),
  });
  private readonly documentosVigentes = computed(() => {
    const total = this.total.hasValue() ? this.total.value() : null;
    if (total === null) return null;
    return total === 1
      ? `1 documento vigente de ${this.equipe()}`
      : `${total} documentos vigentes de ${this.equipe()}`;
  });
  protected readonly ondeProcura = computed(() => {
    const documentos = this.documentosVigentes();
    return documentos ? `Procura em ${documentos}` : '';
  });
  protected readonly procurando = computed(() => {
    const documentos = this.documentosVigentes() ?? `documentos vigentes de ${this.equipe()}`;
    return `Procurando ${documentos.startsWith('1 ') ? 'no' : 'nos'} ${documentos}…`;
  });

  /** Última resposta recebida, para o caso de o histórico não ter carregado. */
  private readonly recente = signal<Consulta | null>(null);
  /** Abrir uma resposta que já veio no histórico não precisa ir à API de novo. */
  private readonly conhecida = computed(() => {
    const id = this.consulta();
    return [this.recente(), ...this.perguntas()].find((c) => c && c.id === id) ?? null;
  });
  protected readonly resposta = rxResource({
    params: () => {
      const id = this.consulta();
      return id && !this.conhecida() ? { equipeId: this.equipeId(), id } : undefined;
    },
    stream: ({ params: { equipeId, id } }) => this.service.obter(equipeId, id),
  });
  protected readonly atual = computed(
    () => this.conhecida() ?? (this.resposta.hasValue() ? this.resposta.value() : null),
  );

  /** Trocar de equipe ou abrir outra resposta descarta a pergunta em andamento. */
  protected readonly envio = linkedSignal<unknown, Envio | null>({
    source: () => [this.equipeId(), this.consulta()],
    computation: () => null,
  });
  /** Número da fonte com o trecho aberto. */
  protected readonly trecho = linkedSignal<unknown, number | null>({
    source: () => [this.equipeId(), this.consulta(), this.envio()],
    computation: () => null,
  });
  protected readonly historicoAberto = signal(false);
  protected readonly rascunho = linkedSignal<unknown, string>({
    source: () => [this.equipeId(), this.consulta()],
    computation: () => '',
  });

  protected readonly fase = computed(() => {
    const envio = this.envio();
    if (envio) return envio.falhou ? 'falhou' : 'perguntando';
    if (!this.consulta()) return 'inicio';
    const atual = this.atual();
    if (atual) return atual.encontrouEvidencia ? 'respondida' : 'sem-evidencia';
    return this.resposta.error() && !this.resposta.isLoading() ? 'indisponivel' : 'abrindo';
  });

  protected readonly cabecalho = computed(() => {
    const envio = this.envio();
    if (envio) {
      const momento = envio.falhou ? quando(envio.em) : 'agora';
      return { pergunta: envio.pergunta, apoio: `Você perguntou ${momento} · ${this.equipe()}` };
    }
    const atual = this.atual();
    if (!atual) return null;
    const ehMinha = atual.usuario.id === this.auth.usuario()?.id;
    const quem = ehMinha ? 'Você' : atual.usuario.nome;
    return {
      pergunta: atual.pergunta,
      apoio: `${quem} perguntou ${quando(atual.criadoEm)} · ${atual.equipeNome}`,
    };
  });

  protected readonly semTrecho = computed(() => {
    const onde = this.documentosVigentes();
    const procurei = onde ? `Procurei ${onde.startsWith('1 ') ? 'no' : 'nos'} ${onde}. ` : '';
    return `${procurei}Nenhum trecho responde “${this.atual()?.pergunta}”.`;
  });

  /** Lido em voz alta quando a resposta chega, porque o foco está no título da pergunta. */
  protected readonly aviso = signal('');

  constructor() {
    afterNextRender(() => {
      if (!this.consulta()) this.campo()?.focar();
    });
  }

  protected perguntar(pergunta: string): void {
    const equipeId = this.equipeId();
    if (this.trecho() !== null) this.deslizarColuna();
    const envio: Envio = { pergunta, em: new Date().toISOString(), falhou: false };
    this.envio.set(envio);
    this.rascunho.set('');
    this.aviso.set('');
    this.irParaOTopo();

    this.service.perguntar(equipeId, { pergunta }).subscribe({
      // Fora daqui não há o que mostrar: a resposta fica no histórico, para quando a pessoa voltar.
      next: (consulta) =>
        this.seAindaAqui(() => {
          if (this.equipeId() !== equipeId) return;
          this.guardar(consulta);
          // A pessoa pode ter aberto outra resposta enquanto esta não chegava.
          if (this.envio() !== envio) return;
          this.recente.set(consulta);
          void this.abrirConsulta(consulta.id);
          this.avisar(consulta);
        }),
      error: () => {
        if (this.envio() === envio) this.envio.set({ ...envio, falhou: true });
      },
    });
  }

  protected async abrirDoHistorico(id: Id): Promise<void> {
    await this.abrirConsulta(id);
    this.irParaOTopo();
  }

  /** Os dois painéis juntos apertariam a resposta, então abrir um fecha o outro. */
  protected alternarHistorico(aberto: boolean): void {
    this.deslizarColuna();
    this.historicoAberto.set(aberto);
    if (aberto) this.trecho.set(null);
    else this.depoisDeDesenhar(() => this.abrirHistorico()?.nativeElement.focus());
  }

  protected abrirTrecho(ordem: number | null): void {
    this.deslizarColuna();
    this.trecho.set(ordem);
    if (ordem !== null) this.historicoAberto.set(false);
  }

  protected refazer(pergunta: string): void {
    this.rascunho.set(pergunta);
    this.campo()?.focar();
  }

  protected copiar(consulta: Consulta): void {
    if (this.clipboard.copy(textoParaCopiar(consulta))) {
      this.notificacao.sucesso('Resposta copiada', { detalhe: 'A lista de fontes foi junto.' });
    } else {
      this.notificacao.erro('O navegador não deixou copiar', {
        detalhe: 'Selecione o texto da resposta e copie pelo teclado.',
      });
    }
  }

  protected abrirDocumento(fonte: Fonte): void {
    this.documentos.abrir(this.equipeId(), fonte);
  }

  /** A coluna muda de lugar quando um painel abre ou fecha; ela acompanha o movimento dele. */
  private deslizarColuna(): void {
    const coluna = this.coluna()?.nativeElement;
    if (coluna) acomodar(() => [coluna], this.injector, 240);
  }

  private async abrirConsulta(id: Id): Promise<void> {
    if (id === this.consulta()) {
      this.envio.set(null);
      return;
    }
    await this.router.navigate(['/equipes', this.equipeId(), 'assistente'], {
      queryParams: { consulta: id },
    });
  }

  private guardar(consulta: Consulta): void {
    if (this.historico.hasValue()) {
      this.historico.update((antigas) => [consulta, ...(antigas ?? [])]);
    } else {
      this.historico.reload();
    }
  }

  private avisar({ encontrouEvidencia, citacoes }: Consulta): void {
    if (!encontrouEvidencia) return;
    const total = citacoes.length === 1 ? '1 fonte' : `${citacoes.length} fontes`;
    this.aviso.set(`Resposta pronta, com ${total}.`);
  }

  /** O campo usado para perguntar sai da tela; o foco vai para a pergunta, no alto. */
  private irParaOTopo(): void {
    this.depoisDeDesenhar(() => this.titulo()?.nativeElement.focus());
  }

  private depoisDeDesenhar(fazer: () => void): void {
    afterNextRender(fazer, { injector: this.injector });
  }
}
