import { Component, ElementRef, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { lerProblema } from '@core/http/problema';
import type { AdicionarMembro, EquipeDetalhe } from '@core/models';
import { NotificacaoService } from '@core/notificacoes/notificacao.service';
import { EquipesService } from '@shared/data-access/equipes.service';
import { Botao } from '@shared/ui/botao/botao';
import { Campo } from '@shared/ui/campo/campo';
import { Entrada } from '@shared/ui/campo/entrada';
import { Dialogo } from '@shared/ui/dialogo/dialogo';
import { focarPrimeiroErro } from '@shared/util/foco';
import { contar } from '@shared/util/texto';
import { mostrarErrosDaApi, preenchido } from '@shared/util/validadores';
import { EscolhaMembros } from './escolha-membros';

/** Cria a equipe já com quem participa dela. Abra por `DialogosDeEquipe`. */
@Component({
  selector: 'app-criar-equipe',
  imports: [Botao, Campo, Dialogo, Entrada, EscolhaMembros, ReactiveFormsModule],
  templateUrl: './criar-equipe.html',
  styles: `
    @use 'app/shared/equipes/formulario' as f;

    form {
      @include f.campos;
    }
  `,
})
export class CriarEquipe {
  private readonly equipes = inject(EquipesService);
  private readonly notificacao = inject(NotificacaoService);
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly ref = inject<MatDialogRef<CriarEquipe, EquipeDetalhe>>(MatDialogRef);

  protected readonly enviando = signal(false);
  protected readonly membros = signal<readonly AdicionarMembro[]>([]);
  protected readonly formulario = inject(NonNullableFormBuilder).group({
    nome: ['', preenchido('Dê um nome à equipe.')],
    descricao: [''],
  });

  protected enviar(): void {
    if (this.enviando()) return;
    if (this.formulario.invalid) {
      focarPrimeiroErro(this.elemento);
      return;
    }
    const { nome, descricao } = this.formulario.getRawValue();
    this.enviando.set(true);
    this.equipes
      .criar({ nome: nome.trim(), descricao: descricao.trim(), membros: [...this.membros()] })
      .subscribe({
        next: (equipe) => {
          const total = equipe.totalMembros;
          this.notificacao.sucesso('Equipe criada', {
            detalhe: total
              ? `${equipe.nome} começa com ${contar(total, 'membro', 'membros')}.`
              : `${equipe.nome} já aparece na lista de equipes.`,
          });
          this.ref.close(equipe);
        },
        error: (erro: unknown) => {
          this.enviando.set(false);
          const { status, detail, errors } = lerProblema(erro);
          if (status === 409) {
            this.formulario.controls.nome.setErrors({ servidor: detail });
          } else if (!mostrarErrosDaApi(this.formulario, erro)) {
            // Alguém escolhido pode ter sido desativado enquanto o diálogo estava aberto.
            if (status === 400) {
              this.notificacao.erro('A equipe não foi criada', {
                detalhe: errors?.['membros']?.[0] ?? detail,
              });
            }
            return;
          }
          focarPrimeiroErro(this.elemento);
        },
      });
  }
}
