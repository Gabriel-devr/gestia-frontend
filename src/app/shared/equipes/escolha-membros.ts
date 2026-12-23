import { Component, computed, inject, model } from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatSelectModule } from '@angular/material/select';
import { AuthService } from '@core/auth/auth.service';
import { type AdicionarMembro, type Id, PAPEIS_EQUIPE, type PapelEquipe } from '@core/models';
import { PessoasService } from '@shared/data-access/pessoas.service';
import { Alerta } from '@shared/ui/alerta/alerta';
import { CaixaSelecao } from '@shared/ui/caixa-selecao/caixa-selecao';
import { Campo } from '@shared/ui/campo/campo';
import { Entrada } from '@shared/ui/campo/entrada';
import { Esqueleto } from '@shared/ui/estados/esqueleto';
import { contar, encontra } from '@shared/util/texto';

/** Pessoas da empresa para marcar, com o papel de cada uma. Quem está criando não aparece. */
@Component({
  selector: 'app-escolha-membros',
  imports: [Alerta, CaixaSelecao, Campo, Entrada, Esqueleto, MatSelectModule, ReactiveFormsModule],
  templateUrl: './escolha-membros.html',
  styleUrl: './escolha-membros.scss',
})
export class EscolhaMembros {
  private readonly service = inject(PessoasService);
  private readonly auth = inject(AuthService);

  readonly escolhidos = model<readonly AdicionarMembro[]>([]);

  protected readonly pessoas = rxResource({ stream: () => this.service.listarParaEquipe() });
  protected readonly busca = new FormControl('', { nonNullable: true });
  protected readonly termo = toSignal(this.busca.valueChanges, { initialValue: '' });
  protected readonly papeis = PAPEIS_EQUIPE;

  /** O que a busca esconde continua marcado. */
  protected readonly visiveis = computed(() => {
    const pessoas = this.pessoas.hasValue() ? this.pessoas.value() : [];
    return pessoas.filter(
      ({ id, nome, email }) =>
        id !== this.auth.usuario()?.id && encontra(this.termo(), nome, email),
    );
  });
  protected readonly resumo = computed(() => {
    const escolhidos = this.escolhidos();
    if (!escolhidos.length) return 'Ninguém escolhido.';
    const total = contar(escolhidos.length, 'pessoa escolhida', 'pessoas escolhidas');
    // O Diretor que cria a equipe já entra nela dirigindo.
    const temDirecao =
      this.auth.papelSistema() !== 'Admin' || escolhidos.some(({ papel }) => papel === 'Diretor');
    return temDirecao ? `${total}.` : `${total}. Sem diretor, ninguém aprova decisões.`;
  });

  protected papelDe(usuarioId: Id): PapelEquipe | undefined {
    return this.escolhidos().find((membro) => membro.usuarioId === usuarioId)?.papel;
  }

  protected alternar(usuarioId: Id): void {
    this.escolhidos.update((atuais) =>
      this.papelDe(usuarioId)
        ? atuais.filter((membro) => membro.usuarioId !== usuarioId)
        : [...atuais, { usuarioId, papel: 'Colaborador' }],
    );
  }

  protected mudarPapel(usuarioId: Id, papel: PapelEquipe): void {
    this.escolhidos.update((atuais) =>
      atuais.map((membro) => (membro.usuarioId === usuarioId ? { usuarioId, papel } : membro)),
    );
  }
}
