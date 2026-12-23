import { booleanAttribute, Component, computed, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import type { EquipeDetalhe, EquipeResumo } from '@core/models';
import { EquipesService } from '@shared/data-access/equipes.service';
import { DialogosDeEquipe } from '@shared/equipes/dialogos-de-equipe';
import { Botao } from '@shared/ui/botao/botao';
import { CabecalhoPagina } from '@shared/ui/cabecalho/cabecalho-pagina';
import { Chip } from '@shared/ui/chip/chip';
import { Dialogos } from '@shared/ui/dialogo/dialogos';
import { EstadoErro } from '@shared/ui/estados/estado-erro';
import { EstadoVazio } from '@shared/ui/estados/estado-vazio';
import { Celula } from '@shared/ui/tabela/celula';
import { CelulaTitulo } from '@shared/ui/tabela/celula-titulo';
import { type Coluna, Tabela } from '@shared/ui/tabela/tabela';
import { porNome } from '@shared/util/texto';
import { EditarEquipe } from '../editar-equipe';

/** Equipes da empresa, para o Admin, ou só as que a pessoa dirige. */
@Component({
  selector: 'app-lista-equipes',
  imports: [
    Botao,
    CabecalhoPagina,
    Celula,
    CelulaTitulo,
    Chip,
    EstadoErro,
    EstadoVazio,
    RouterLink,
    Tabela,
  ],
  templateUrl: './lista-equipes.html',
  styles: `
    :host {
      display: grid;
      gap: 24px;
    }

    app-estado-vazio,
    app-estado-erro {
      max-width: 632px;
    }

    a {
      margin-left: 4px;
    }
  `,
})
export class ListaEquipes {
  private readonly service = inject(EquipesService);
  private readonly dialogos = inject(Dialogos);
  private readonly dialogosDeEquipe = inject(DialogosDeEquipe);
  private readonly router = inject(Router);

  /** Vem da rota: quem abre é o Diretor, que não edita nome nem descrição. */
  readonly daDirecao = input(false, { transform: booleanAttribute });

  protected readonly equipes = rxResource({ stream: () => this.service.listar() });
  protected readonly lista = computed(() =>
    this.equipes.hasValue()
      ? this.equipes.value().map((equipe) => ({
          ...equipe,
          direcao: equipe.diretores.map(({ nome }) => nome).join(', '),
        }))
      : [],
  );
  protected readonly falhou = computed(() => !!this.equipes.error() && !this.equipes.isLoading());
  protected readonly vazia = computed(
    () => this.equipes.hasValue() && this.equipes.value().length === 0,
  );

  protected readonly porId = ({ id }: EquipeResumo) => id;
  protected readonly colunas: Coluna[] = [
    {
      id: 'equipe',
      titulo: 'Equipe',
      esqueleto: 'titulo',
      larguras: [150, 190, 120],
      largurasApoio: [220, 260, 190],
    },
    { id: 'direcao', titulo: 'Direção', largura: '260px', larguras: [110] },
    { id: 'membros', titulo: 'Membros', largura: '130px', larguras: [24] },
    {
      id: 'acoes',
      titulo: 'Ações',
      tituloOculto: true,
      largura: '252px',
      tipo: 'botoes',
      larguras: [150],
    },
  ];

  protected criar(): void {
    this.dialogosDeEquipe
      .criarEquipe()
      .subscribe(
        ({ id }) =>
          void this.router.navigate([
            this.daDirecao() ? '/minhas-equipes' : '/empresa/equipes',
            id,
          ]),
      );
  }

  protected cadastrar(): void {
    this.dialogosDeEquipe.cadastrarMembro().subscribe(() => this.equipes.reload());
  }

  protected editar(equipe: EquipeResumo): void {
    this.dialogos
      .abrir<EditarEquipe, EquipeDetalhe>(EditarEquipe, equipe)
      .afterClosed()
      .subscribe((salva) => {
        if (!salva) return;
        this.equipes.update((atuais) =>
          atuais?.map((atual) => (atual.id === salva.id ? salva : atual)).sort(porNome),
        );
      });
  }
}
