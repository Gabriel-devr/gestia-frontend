import type { HttpErrorResponse } from '@angular/common/http';
import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '@core/auth/auth.service';
import { nomeDaEquipe } from '@core/auth/nome-da-equipe';
import { lerProblema } from '@core/http/problema';
import type { Id, TrechoFonte } from '@core/models';
import { NotificacaoService } from '@core/notificacoes/notificacao.service';
import { AbrirDocumentoService } from '@shared/data-access/abrir-documento.service';
import { Alerta } from '@shared/ui/alerta/alerta';
import { Botao } from '@shared/ui/botao/botao';
import { LinkVoltar } from '@shared/ui/cabecalho/link-voltar';
import { Campo } from '@shared/ui/campo/campo';
import { Entrada } from '@shared/ui/campo/entrada';
import { type Fonte, numerarFontes } from '@shared/ui/citacao/fonte';
import { FonteVinculada } from '@shared/ui/citacao/fonte-vinculada';
import { PainelTrecho } from '@shared/ui/citacao/painel-trecho';
import { Dialogos } from '@shared/ui/dialogo/dialogos';
import { Esqueleto } from '@shared/ui/estados/esqueleto';
import { EstadoErro } from '@shared/ui/estados/estado-erro';
import { acomodar } from '@shared/util/acomodar';
import { enquantoNaTela } from '@shared/util/enquanto-na-tela';
import { focarPrimeiroErro } from '@shared/util/foco';
import { preenchido } from '@shared/util/validadores';
import { finalize, map, type Observable, of, tap } from 'rxjs';
import { DecisoesService } from '../data-access/decisoes.service';
import { AdicionarFonte, type DadosAdicionarFonte } from './adicionar-fonte';
import { daConsulta, daDecisao, type Origem, SEM_ORIGEM } from './origem';

/**
 * Formulário da proposta. Com `?consulta=id`, abre com a resposta do assistente e as fontes dela;
 * com `?decisao=id`, com o texto de uma decisão rejeitada.
 */
@Component({
  selector: 'app-propor-decisao',
  imports: [
    Alerta,
    Botao,
    Campo,
    Entrada,
    Esqueleto,
    EstadoErro,
    FonteVinculada,
    LinkVoltar,
    PainelTrecho,
    ReactiveFormsModule,
    RouterLink,
  ],
  templateUrl: './propor-decisao.html',
  styleUrl: './propor-decisao.scss',
})
export class ProporDecisao {
  private readonly service = inject(DecisoesService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly dialogos = inject(Dialogos);
  private readonly notificacao = inject(NotificacaoService);
  private readonly documentos = inject(AbrirDocumentoService);
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly destruicao = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly seAindaAqui = enquantoNaTela();

  readonly equipeId = input.required<Id>();
  readonly consulta = input<Id>();
  readonly decisao = input<Id>();

  private readonly alerta = viewChild(Alerta);

  protected readonly equipe = computed(() => nomeDaEquipe(this.auth, this.equipeId()));
  protected readonly voltar = computed(() => {
    const consulta = this.consulta();
    return consulta
      ? {
          rota: ['/equipes', this.equipeId(), 'assistente'],
          parametros: { consulta },
          rotulo: 'Voltar para a resposta',
        }
      : {
          rota: ['/equipes', this.equipeId(), 'minhas-decisoes'],
          parametros: undefined,
          rotulo: 'Voltar para Minhas decisões',
        };
  });
  protected readonly descricao = computed(() => {
    if (this.consulta()) {
      return 'O contexto e as fontes vieram da resposta do assistente. Revise antes de enviar.';
    }
    if (this.decisao()) {
      return 'O texto e as fontes vieram da decisão rejeitada. Ajuste o que o diretor pediu.';
    }
    return `Revise antes de enviar. O diretor de ${this.equipe()} avalia.`;
  });

  protected readonly origem = rxResource({
    params: () => ({
      equipeId: this.equipeId(),
      consulta: this.consulta(),
      decisao: this.decisao(),
    }),
    stream: ({ params: { equipeId, consulta, decisao } }): Observable<Origem> => {
      if (consulta) return this.service.consultaDeOrigem(equipeId, consulta).pipe(map(daConsulta));
      if (decisao) return this.service.obter(equipeId, decisao).pipe(map(daDecisao));
      return of(SEM_ORIGEM);
    },
  });
  protected readonly naoExiste = computed(
    () => (this.origem.error() as Partial<HttpErrorResponse> | undefined)?.status === 404,
  );

  protected readonly form = inject(NonNullableFormBuilder).group({
    titulo: ['', preenchido('Escreva um título que diga o que será feito.')],
    contexto: ['', preenchido('Conte o que aconteceu e por que é preciso decidir.')],
    alternativas: [''],
    justificativa: [
      '',
      preenchido('Explique por que esta é a melhor alternativa. O diretor avalia com base nisso.'),
    ],
  });
  private readonly trechos = linkedSignal<Origem | null, TrechoFonte[]>({
    source: () => (this.origem.hasValue() ? this.origem.value() : null),
    computation: (origem) => origem?.fontes ?? [],
  });
  protected readonly fontes = computed(() => numerarFontes(this.trechos()));
  protected readonly trecho = signal<number | null>(null);

  protected readonly enviando = signal(false);
  protected readonly erroGeral = signal<string | null>(null);
  protected readonly erroDasFontes = signal<string | null>(null);

  constructor() {
    effect(() => {
      if (this.origem.hasValue()) this.form.reset(this.origem.value().campos);
    });
  }

  /**
   * Pergunta antes de perder o que foi digitado. Não pergunta durante o envio, que segue sozinho,
   * nem quando a saída não é escolha da pessoa: ao sair da conta ou ao perder o acesso.
   */
  podeSair(destino: string): boolean | Observable<boolean> {
    const obrigada = !this.auth.token() || destino.startsWith('/sem-permissao');
    const digitou =
      this.form.dirty && Object.values(this.form.getRawValue()).some((texto) => texto.trim());
    if (obrigada || this.enviando() || !digitou) return true;
    return this.dialogos
      .confirmar({
        titulo: 'Sair sem enviar a proposta?',
        detalhe: 'O que você escreveu será perdido.',
        confirmar: 'Sair sem enviar',
      })
      .pipe(
        // Um redirecionamento no caminho não deve perguntar de novo.
        tap((sair) => sair && this.form.markAsPristine()),
      );
  }

  protected adicionarFonte(): void {
    const usuarioId = this.auth.usuario()?.id;
    if (!usuarioId || this.enviando()) return;
    this.dialogos
      .abrir<AdicionarFonte, TrechoFonte[], DadosAdicionarFonte>(
        AdicionarFonte,
        {
          equipeId: this.equipeId(),
          equipe: this.equipe(),
          usuarioId,
          vinculados: this.trechos().map(({ trechoId }) => trechoId),
        },
        { width: '640px', position: { top: 'min(120px, 12dvh)' }, autoFocus: 'dialog' },
      )
      .afterClosed()
      .subscribe((novos) => {
        if (!novos) return;
        this.erroDasFontes.set(null);
        this.acomodarFontes();
        this.trechos.update((atuais) => [...atuais, ...novos]);
      });
  }

  /** O botão some junto com a fonte; o foco segue para a vizinha ou para "Adicionar fonte". */
  protected removerFonte({ trechoId, ordem }: Fonte): void {
    this.erroDasFontes.set(null);
    this.trecho.set(null);
    this.acomodarFontes();
    this.trechos.update((atuais) => atuais.filter((t) => t.trechoId !== trechoId));
    const total = this.trechos().length;
    const alvo = total ? `li:nth-child(${Math.min(ordem, total)}) [appBotaoIcone]` : '.adicionar';
    this.depoisDeDesenhar(() => this.elemento.querySelector<HTMLElement>(alvo)?.focus());
  }

  private acomodarFontes(): void {
    acomodar(() => this.elemento.querySelectorAll('.fontes li, .adicionar'), this.injector);
  }

  protected abrirDocumento(fonte: Fonte): void {
    this.documentos.abrir(this.equipeId(), fonte);
  }

  protected enviar(): void {
    if (this.enviando()) return;
    this.erroGeral.set(null);
    this.erroDasFontes.set(null);
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      focarPrimeiroErro(this.elemento);
      return;
    }

    const { titulo, contexto, alternativas, justificativa } = this.form.getRawValue();
    const consultaOrigemId = this.origem.value()?.consultaOrigemId;
    this.enviando.set(true);
    this.service
      .propor(this.equipeId(), {
        titulo: titulo.trim(),
        contexto: contexto.trim(),
        alternativas: alternativas.trim(),
        justificativa: justificativa.trim(),
        trechoIds: this.trechos().map(({ trechoId }) => trechoId),
        ...(consultaOrigemId ? { consultaOrigemId } : {}),
      })
      .pipe(finalize(() => this.enviando.set(false)))
      .subscribe({
        next: ({ id, equipeId, equipeNome }) => {
          this.form.markAsPristine();
          this.seAindaAqui(() => {
            // Trocar de equipe no meio do envio reaproveita a tela para outra proposta.
            if (this.equipeId() !== equipeId) return;
            // Voltar depois do envio não deve reabrir o formulário já enviado.
            void this.router.navigate(['/equipes', equipeId, 'decisoes', id], { replaceUrl: true });
          });
          this.notificacao.sucesso('Decisão enviada', {
            detalhe: `O diretor de ${equipeNome} já pode avaliar.`,
          });
        },
        error: (erro: unknown) => this.mostrarErros(erro),
      });
  }

  /** Cada mensagem da API vai para o seu campo; o que não é de um campo fica no alto. */
  private mostrarErros(erro: unknown): void {
    const problema = lerProblema(erro);
    if (problema.status !== 400) return;
    if (this.destruicao.destroyed) {
      // Sem o formulário para mostrar o motivo, o aviso é o único jeito de saber que não foi.
      this.notificacao.erro('A decisão não foi enviada', {
        detalhe: Object.values(problema.errors ?? {})[0]?.[0] ?? problema.detail,
      });
      return;
    }
    const gerais: string[] = [];
    for (const [nome, mensagens] of Object.entries(problema.errors ?? {})) {
      const texto = mensagens.join(' ');
      const controle = this.form.get(nome);
      if (controle) {
        controle.setErrors({ servidor: texto });
        controle.markAsTouched();
      } else if (nome === 'trechoIds') this.erroDasFontes.set(texto);
      else gerais.push(texto);
    }
    const semDetalhes = !this.erroDasFontes() && this.form.valid && !gerais.length;
    if (gerais.length || semDetalhes) {
      this.erroGeral.set(gerais.join(' ') || (problema.detail ?? problema.title));
      this.depoisDeDesenhar(() => this.alerta()?.focar());
    } else {
      focarPrimeiroErro(this.elemento);
    }
  }

  private depoisDeDesenhar(fazer: () => void): void {
    afterNextRender(fazer, { injector: this.injector });
  }
}
