import {
  afterNextRender,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  output,
} from '@angular/core';
import type { Consulta, Id } from '@core/models';
import { BotaoIcone } from '@shared/ui/botao/botao-icone';
import { Esqueleto } from '@shared/ui/estados/esqueleto';
import { agruparPorPeriodo, resumoDaConsulta } from '../historico';

/** Perguntas anteriores da pessoa nesta equipe, ao lado da conversa. */
@Component({
  selector: 'app-painel-historico',
  imports: [BotaoIcone, Esqueleto],
  templateUrl: './painel-historico.html',
  styleUrl: './painel-historico.scss',
  host: {
    role: 'complementary',
    'animate.leave': 'saindo',
    'aria-labelledby': 'titulo-historico',
    '(keydown.escape)': 'fechar.emit()',
  },
})
export class PainelHistorico {
  readonly consultas = input.required<readonly Consulta[]>();
  readonly equipe = input.required<string>();
  readonly situacao = input.required<'carregando' | 'erro' | 'pronto'>();
  /** A que está aberta na conversa. */
  readonly atual = input<Id | null>(null);
  /** O Diretor recebe também as perguntas do resto da equipe. */
  readonly daEquipe = input(false);

  readonly abrir = output<Id>();
  readonly fechar = output<void>();
  readonly tentarDeNovo = output<void>();

  protected readonly grupos = computed(() =>
    agruparPorPeriodo(this.consultas()).map(({ titulo, consultas }) => ({
      titulo,
      itens: consultas.map((consulta) => ({
        id: consulta.id,
        pergunta: consulta.pergunta,
        resumo: resumoDaConsulta(consulta) + (this.daEquipe() ? ` · ${consulta.usuario.nome}` : ''),
      })),
    })),
  );

  constructor() {
    const elemento = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    // O botão que abriu o painel sai da tela; o foco vem para o que tomou o lugar dele.
    afterNextRender(() => elemento.querySelector<HTMLElement>('.fechar')?.focus());
  }
}
