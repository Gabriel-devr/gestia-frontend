import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  FormControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSelectModule } from '@angular/material/select';
import { lerProblema } from '@core/http/problema';
import {
  type Documento,
  type Id,
  TAMANHO_MAXIMO_ARQUIVO,
  type TipoDocumento,
  TIPOS_DOCUMENTO,
} from '@core/models';
import { Alerta } from '@shared/ui/alerta/alerta';
import { Botao } from '@shared/ui/botao/botao';
import { BotaoIcone } from '@shared/ui/botao/botao-icone';
import { Campo } from '@shared/ui/campo/campo';
import { Entrada } from '@shared/ui/campo/entrada';
import { Selecao } from '@shared/ui/campo/selecao';
import { Dialogo } from '@shared/ui/dialogo/dialogo';
import { Icone } from '@shared/ui/icone/icone';
import { focarPrimeiroErro } from '@shared/util/foco';
import { mostrarErrosDaApi, preenchido } from '@shared/util/validadores';
import type { Subscription } from 'rxjs';
import { DocumentosService } from '../data-access/documentos.service';
import { comTipo, emMegabytes, recusar } from './arquivo';

export interface DadosEnviarDocumento {
  equipeId: Id;
  /** Presente quando o arquivo é a nova versão deste documento. */
  substituir?: Pick<Documento, 'id' | 'titulo' | 'tipo'>;
}

/** Envio de um documento novo ou de uma nova versão. Fecha com o documento criado. */
@Component({
  selector: 'app-enviar-documento',
  imports: [
    Alerta,
    Botao,
    BotaoIcone,
    Campo,
    Dialogo,
    Entrada,
    Icone,
    MatSelectModule,
    ReactiveFormsModule,
    Selecao,
  ],
  templateUrl: './enviar-documento.html',
  styleUrl: './enviar-documento.scss',
  host: {
    // Soltar o arquivo fora da área faria o navegador sair da página para abri-lo.
    '(document:dragover)': '$event.preventDefault()',
    '(document:drop)': '$event.preventDefault()',
  },
})
export class EnviarDocumento {
  private readonly service = inject(DocumentosService);
  private readonly ref = inject<MatDialogRef<EnviarDocumento, Documento>>(MatDialogRef);
  private readonly dados = inject<DadosEnviarDocumento>(MAT_DIALOG_DATA);
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  private readonly aoDestruir = inject(DestroyRef);
  private readonly seletor = viewChild.required<ElementRef<HTMLInputElement>>('seletor');

  protected readonly tipos = TIPOS_DOCUMENTO;
  protected readonly limite = emMegabytes(TAMANHO_MAXIMO_ARQUIVO);
  protected readonly textos = this.dados.substituir
    ? {
        titulo: `Substituir “${this.dados.substituir.titulo}”`,
        detalhe:
          'A versão atual fica no histórico como Substituído e o assistente deixa de usá-la.',
        enviar: 'Substituir documento',
      }
    : {
        titulo: 'Enviar documento',
        detalhe: 'O assistente passa a usar o documento assim que a indexação terminar.',
        enviar: 'Enviar documento',
      };

  protected readonly form = inject(NonNullableFormBuilder).group({
    titulo: [
      this.dados.substituir?.titulo ?? '',
      preenchido('Escreva o título que a equipe vai procurar.'),
    ],
    tipo: new FormControl<TipoDocumento | null>(
      this.dados.substituir?.tipo ?? null,
      Validators.required,
    ),
  });

  protected readonly arquivo = signal<File | null>(null);
  protected readonly erroDoArquivo = signal<string | null>(null);
  protected readonly erroGeral = signal<string | null>(null);
  protected readonly arrastando = signal(false);
  /** Nulo quando nada está sendo enviado. */
  protected readonly percentual = signal<number | null>(null);
  protected readonly enviando = computed(() => this.percentual() !== null);
  protected readonly tamanho = computed(() => {
    const total = this.arquivo()?.size ?? 0;
    const percentual = this.percentual();
    return percentual === null
      ? `${emMegabytes(total)} MB`
      : `${emMegabytes((total * percentual) / 100)} de ${emMegabytes(total)} MB enviados`;
  });
  private envio?: Subscription;

  protected procurar(): void {
    this.seletor().nativeElement.click();
  }

  protected escolher(arquivos: FileList | null | undefined): void {
    const original = arquivos?.[0];
    // Escolher de novo o mesmo arquivo, depois de corrigi-lo, precisa avisar outra vez.
    this.seletor().nativeElement.value = '';
    if (!original) return;
    const arquivo = comTipo(original);
    this.arquivo.set(arquivo);
    this.erroGeral.set(null);
    this.erroDoArquivo.set(recusar(arquivo));
    this.focar(this.erroDoArquivo() ? '.outro' : 'input[formControlName=titulo]');
  }

  protected soltar(evento: DragEvent): void {
    evento.preventDefault();
    this.arrastando.set(false);
    this.escolher(evento.dataTransfer?.files);
  }

  protected remover(): void {
    this.interromper();
    this.arquivo.set(null);
    this.erroDoArquivo.set(null);
    this.focar('.area');
  }

  /** Durante o envio, só o interrompe: o arquivo e os campos ficam para tentar de novo. */
  protected cancelar(): void {
    if (this.enviando()) {
      this.interromper();
      this.focar('.enviar');
    } else this.ref.close();
  }

  protected enviar(): void {
    const arquivo = this.arquivo();
    if (!arquivo || this.erroDoArquivo() || this.enviando()) return;
    this.erroGeral.set(null);
    this.form.markAllAsTouched();
    const { titulo, tipo } = this.form.getRawValue();
    if (this.form.invalid || !tipo) {
      focarPrimeiroErro(this.elemento);
      return;
    }

    const { equipeId, substituir } = this.dados;
    const envio = { arquivo, titulo: titulo.trim(), tipo };
    this.percentual.set(0);
    this.envio = (
      substituir
        ? this.service.substituir(equipeId, substituir.id, envio)
        : this.service.enviar(equipeId, envio)
    )
      .pipe(takeUntilDestroyed(this.aoDestruir))
      .subscribe({
        next: (andamento) => {
          if (andamento.situacao === 'enviando') this.percentual.set(andamento.percentual);
          else this.ref.close(andamento.documento);
        },
        error: (erro: unknown) => {
          this.percentual.set(null);
          this.mostrarErro(erro);
        },
      });
  }

  private interromper(): void {
    this.envio?.unsubscribe();
    this.percentual.set(null);
  }

  private mostrarErro(erro: unknown): void {
    const problema = lerProblema(erro);
    // Os outros erros já apareceram num toast.
    if (problema.status !== 400 && problema.status !== 409) return;
    const doArquivo = problema.errors?.['arquivo']?.[0];
    const mostrou = mostrarErrosDaApi(this.form, erro);
    if (doArquivo || problema.codigo === 'documento_duplicado') {
      this.erroDoArquivo.set(doArquivo ?? problema.detail ?? problema.title);
      this.focar('.outro');
    } else if (mostrou) focarPrimeiroErro(this.elemento);
    else this.erroGeral.set(problema.detail ?? problema.title);
  }

  private focar(alvo: string): void {
    afterNextRender(() => this.elemento.querySelector<HTMLElement>(alvo)?.focus(), {
      injector: this.injector,
    });
  }
}
