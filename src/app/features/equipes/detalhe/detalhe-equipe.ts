import {
  afterNextRender,
  booleanAttribute,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  input,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '@core/auth/auth.service';
import type { EquipeDetalhe, Id, MembroEquipe } from '@core/models';
import { NotificacaoService } from '@core/notificacoes/notificacao.service';
import { EquipesService } from '@shared/data-access/equipes.service';
import { DialogosDeEquipe } from '@shared/equipes/dialogos-de-equipe';
import { Botao } from '@shared/ui/botao/botao';
import { CabecalhoPagina } from '@shared/ui/cabecalho/cabecalho-pagina';
import { TituloSecao } from '@shared/ui/cabecalho/titulo-secao';
import { Chip } from '@shared/ui/chip/chip';
import { ChipStatus } from '@shared/ui/chip/chip-status';
import { Dialogos } from '@shared/ui/dialogo/dialogos';
import { Dica } from '@shared/ui/dica/dica';
import { Esqueleto } from '@shared/ui/estados/esqueleto';
import { EstadoErro } from '@shared/ui/estados/estado-erro';
import { EstadoVazio } from '@shared/ui/estados/estado-vazio';
import { Icone } from '@shared/ui/icone/icone';
import { Celula } from '@shared/ui/tabela/celula';
import { CelulaPessoa } from '@shared/ui/tabela/celula-pessoa';
import { type Coluna, Tabela } from '@shared/ui/tabela/tabela';
import { acomodar } from '@shared/util/acomodar';
import { dataCurta } from '@shared/util/tempo';
import { primeiroNome } from '@shared/util/texto';
import { catchError, of } from 'rxjs';
import { EditarEquipe } from '../editar-equipe';

/**
 * Quem participa de uma equipe, com que papel e desde quando. O Admin edita a equipe; o Diretor
 * cadastra pessoas nela e redefine a senha dos colaboradores.
 */
@Component({
  selector: 'app-detalhe-equipe',
  imports: [
    Botao,
    CabecalhoPagina,
    Celula,
    CelulaPessoa,
    Chip,
    ChipStatus,
    Dica,
    Esqueleto,
    EstadoErro,
    EstadoVazio,
    Icone,
    RouterLink,
    Tabela,
    TituloSecao,
  ],
  templateUrl: './detalhe-equipe.html',
  styleUrl: './detalhe-equipe.scss',
})
export class DetalheEquipe {
  private readonly service = inject(EquipesService);
  private readonly dialogos = inject(Dialogos);
  private readonly dialogosDeEquipe = inject(DialogosDeEquipe);
  private readonly notificacao = inject(NotificacaoService);

  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  readonly equipeId = input.required<Id>();
  /** Vem da rota: quem abre é o Diretor. */
  readonly daDirecao = input(false, { transform: booleanAttribute });

  protected readonly lista = computed(() =>
    this.daDirecao() ? '/minhas-equipes' : '/empresa/equipes',
  );

  protected readonly equipe = rxResource({
    params: () => this.equipeId(),
    stream: ({ params }) => this.service.obter(params),
  });
  /** Continua nulo durante uma nova tentativa, para o esqueleto aparecer. */
  protected readonly dados = computed(() =>
    this.equipe.hasValue() && !this.equipe.isLoading() ? this.equipe.value() : null,
  );
  protected readonly membros = computed(() => this.dados()?.membros ?? []);

  protected readonly colunas: Coluna[] = [
    {
      id: 'pessoa',
      titulo: 'Pessoa',
      largura: '440px',
      esqueleto: 'pessoa',
      largurasApoio: [180, 220, 150, 200, 170, 210, 160, 190],
    },
    { id: 'papel', titulo: 'Papel', largura: '200px', esqueleto: 'chip', larguras: [90] },
    { id: 'entrou', titulo: 'Entrou em', largura: '200px', larguras: [76] },
    { id: 'acoes', titulo: 'Ações', tituloOculto: true, tipo: 'botoes', larguras: [106] },
  ];
  protected readonly porUsuario = ({ usuarioId }: MembroEquipe) => usuarioId;
  protected readonly dataCurta = dataCurta;

  protected editar(equipe: EquipeDetalhe): void {
    this.dialogos
      .abrir<EditarEquipe, EquipeDetalhe>(EditarEquipe, equipe)
      .afterClosed()
      .subscribe((salva) => {
        if (salva) this.equipe.set(salva);
      });
  }

  protected adicionar({ id, nome, membros }: EquipeDetalhe): void {
    this.dialogosDeEquipe
      .adicionarMembro({ equipe: { id, nome }, membros: membros.map((m) => m.usuarioId) })
      .subscribe((membro) => this.trocarMembros((atuais) => [...atuais, membro].sort(porPapel)));
  }

  protected cadastrar({ id }: EquipeDetalhe): void {
    // A pessoa pode ter ido para outra equipe que o Diretor dirige; a lista vem de novo da API.
    this.dialogosDeEquipe.cadastrarMembro({ equipeId: id }).subscribe(() => this.equipe.reload());
  }

  /** Vazio quando pode. */
  protected porQueNaoRedefinir({ usuarioId, papel, podeRedefinirSenha }: MembroEquipe): string {
    if (usuarioId === this.auth.usuario()?.id) {
      return 'Para trocar a sua, saia e use “Esqueci a senha”.';
    }
    if (papel === 'Diretor') return 'Só o Admin redefine a senha de quem dirige uma equipe.';
    return podeRedefinirSenha
      ? ''
      : 'Esta pessoa dirige outra equipe. Só o Admin redefine a senha dela.';
  }

  protected redefinirSenha({ usuarioId, nome, email }: MembroEquipe): void {
    this.dialogosDeEquipe.redefinirSenha({ id: usuarioId, nome, email }).subscribe();
  }

  protected encerrar(equipe: EquipeDetalhe, membro: MembroEquipe): void {
    const nome = primeiroNome(membro.nome);
    const euMesmo = membro.usuarioId === this.auth.usuario()?.id;
    const saida = `${euMesmo ? 'Você' : nome} deixa de acessar a equipe ${equipe.nome}. O que registrou continua na equipe`;
    const semDirecao = ehUnicaDirecao(equipe.membros, membro);
    this.dialogos
      .confirmar({
        titulo: euMesmo ? 'Encerrar o seu vínculo?' : `Encerrar o vínculo de ${membro.nome}?`,
        detalhe:
          semDirecao || euMesmo || !membro.ativo
            ? `${saida}.`
            : `${saida}, e o usuário segue ativo na Gestia.`,
        ...(semDirecao && {
          aviso: {
            titulo: euMesmo ? 'Só você dirige esta equipe' : `${nome} é a única pessoa na direção`,
            texto: `Sem diretor, ninguém aprova decisões em ${equipe.nome}. Adicione outro diretor antes de encerrar este vínculo.`,
          },
        }),
        confirmar: 'Encerrar vínculo',
        andamento: 'Encerrando…',
        executar: () => this.service.encerrarVinculo(equipe.id, membro.usuarioId),
      })
      .subscribe((confirmou) => {
        if (!confirmou) return;
        if (euMesmo) {
          this.notificacao.sucesso('Vínculo encerrado', {
            detalhe: `Você não participa mais da equipe ${equipe.nome}.`,
          });
          // A sessão ainda está sendo relida; o início decide para onde a pessoa pode ir.
          this.auth
            .recarregar()
            .pipe(catchError(() => of(null)))
            .subscribe(() => void this.router.navigateByUrl('/'));
          return;
        }
        this.trocarMembros((atuais) => atuais.filter((m) => m.usuarioId !== membro.usuarioId));
        this.devolverFoco();
        this.notificacao.sucesso('Vínculo encerrado', {
          detalhe: `${membro.nome} não acessa mais a equipe ${equipe.nome}.`,
        });
      });
  }

  /** A linha de quem saiu some com o botão que tinha o foco; ele passa para o que vem a seguir. */
  private devolverFoco(): void {
    afterNextRender(
      () => this.elemento.querySelector<HTMLElement>('td button, app-estado-vazio button')?.focus(),
      { injector: this.injector },
    );
  }

  private trocarMembros(trocar: (atuais: MembroEquipe[]) => MembroEquipe[]): void {
    acomodar(() => this.elemento.querySelectorAll('tr.linha'), this.injector);
    this.equipe.update((equipe) => equipe && { ...equipe, membros: trocar(equipe.membros) });
  }
}

/** Mesma ordem da API: a direção primeiro e, em cada papel, por nome. */
function porPapel(a: MembroEquipe, b: MembroEquipe): number {
  return (
    Number(b.papel === 'Diretor') - Number(a.papel === 'Diretor') ||
    a.nome.localeCompare(b.nome, 'pt-BR')
  );
}

/** Quem está com a conta desativada não conta: não consegue entrar para aprovar nada. */
function ehUnicaDirecao(membros: MembroEquipe[], { usuarioId, papel }: MembroEquipe): boolean {
  return (
    papel === 'Diretor' &&
    !membros.some((m) => m.papel === 'Diretor' && m.ativo && m.usuarioId !== usuarioId)
  );
}
