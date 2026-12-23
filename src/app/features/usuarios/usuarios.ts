import { Component, computed, inject } from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatSelectModule } from '@angular/material/select';
import { AuthService } from '@core/auth/auth.service';
import type { UsuarioDaEmpresa } from '@core/models';
import { NotificacaoService } from '@core/notificacoes/notificacao.service';
import { DialogosDeEquipe } from '@shared/equipes/dialogos-de-equipe';
import { Botao } from '@shared/ui/botao/botao';
import { CabecalhoPagina } from '@shared/ui/cabecalho/cabecalho-pagina';
import { Campo } from '@shared/ui/campo/campo';
import { Entrada } from '@shared/ui/campo/entrada';
import { Selecao } from '@shared/ui/campo/selecao';
import { Chip } from '@shared/ui/chip/chip';
import { Dialogos } from '@shared/ui/dialogo/dialogos';
import { EstadoErro } from '@shared/ui/estados/estado-erro';
import { EstadoVazio } from '@shared/ui/estados/estado-vazio';
import { SemResultado } from '@shared/ui/estados/sem-resultado';
import { Celula } from '@shared/ui/tabela/celula';
import { CelulaPessoa } from '@shared/ui/tabela/celula-pessoa';
import { Paginacao } from '@shared/ui/tabela/paginacao';
import { type Coluna, Tabela } from '@shared/ui/tabela/tabela';
import { ITENS_POR_PAGINA, paginar } from '@shared/util/paginar';
import { dataCurta } from '@shared/util/tempo';
import { contar, encontra, porNome, primeiroNome } from '@shared/util/texto';
import { tap } from 'rxjs';
import { UsuariosService } from './data-access/usuarios.service';

type Situacao = 'todos' | 'ativos' | 'inativos';

/** Todas as contas da empresa. É aqui que o Admin cadastra, desativa e redefine senhas. */
@Component({
  selector: 'app-usuarios',
  imports: [
    Botao,
    CabecalhoPagina,
    Campo,
    Celula,
    CelulaPessoa,
    Chip,
    Entrada,
    EstadoErro,
    EstadoVazio,
    MatSelectModule,
    Paginacao,
    ReactiveFormsModule,
    Selecao,
    SemResultado,
    Tabela,
  ],
  templateUrl: './usuarios.html',
  styleUrl: './usuarios.scss',
})
export class Usuarios {
  private readonly service = inject(UsuariosService);
  private readonly dialogos = inject(Dialogos);
  private readonly dialogosDeEquipe = inject(DialogosDeEquipe);
  private readonly notificacao = inject(NotificacaoService);
  private readonly auth = inject(AuthService);

  protected readonly euId = computed(() => this.auth.usuario()?.id);
  protected readonly empresa = computed(() => this.auth.usuario()?.organizacaoNome ?? '');
  protected readonly temEquipe = computed(() => this.auth.equipes().length > 0);

  protected readonly usuarios = rxResource({ stream: () => this.service.listar() });
  private readonly todos = computed(() => (this.usuarios.hasValue() ? this.usuarios.value() : []));
  protected readonly falhou = computed(() => !!this.usuarios.error() && !this.usuarios.isLoading());
  protected readonly soVoce = computed(() => this.usuarios.hasValue() && this.todos().length <= 1);

  protected readonly busca = new FormControl('', { nonNullable: true });
  protected readonly situacao = new FormControl<Situacao>('todos', { nonNullable: true });
  private readonly termo = toSignal(this.busca.valueChanges, { initialValue: '' });
  private readonly situacaoAtual = toSignal(this.situacao.valueChanges, {
    initialValue: 'todos' as Situacao,
  });

  protected readonly filtrados = computed(() => {
    const situacao = this.situacaoAtual();
    return this.todos()
      .filter(({ ativo }) => situacao === 'todos' || ativo === (situacao === 'ativos'))
      .filter(({ nome, email }) => encontra(this.termo(), nome, email))
      .map((usuario) => ({ ...usuario, ondeAtua: descreverEquipes(usuario) }));
  });
  private readonly paginado = paginar(
    this.filtrados,
    computed(() => `${this.situacaoAtual()}|${this.termo()}`),
  );
  protected readonly pagina = this.paginado.pagina;
  protected readonly visiveis = this.paginado.visiveis;

  protected readonly resumo = computed(() => {
    const total = this.filtrados().length;
    if (this.situacaoAtual() === 'ativos') return contar(total, 'usuário ativo', 'usuários ativos');
    if (this.situacaoAtual() === 'inativos') {
      return contar(total, 'usuário inativo', 'usuários inativos');
    }
    return contar(total, 'usuário', 'usuários');
  });
  protected readonly semResultado = computed(() => {
    const termo = this.termo().trim();
    if (!termo) {
      return {
        texto: `Ninguém está ${this.situacaoAtual() === 'inativos' ? 'com a conta inativa' : 'com a conta ativa'}.`,
        acao: 'Ver todos',
      };
    }
    return this.situacaoAtual() === 'todos'
      ? {
          texto: `Ninguém com “${termo}” no nome ou no e-mail. Confira a escrita ou limpe a busca.`,
          acao: 'Limpar busca',
        }
      : {
          texto: `Ninguém com “${termo}” entre os ${this.situacaoAtual()}. Limpe os filtros para ver todos.`,
          acao: 'Limpar filtros',
        };
  });

  protected readonly colunas: Coluna[] = [
    {
      id: 'usuario',
      titulo: 'Usuário',
      largura: '380px',
      esqueleto: 'pessoa',
      largurasApoio: [180, 220, 150, 200, 170, 210, 160, 190],
    },
    { id: 'equipes', titulo: 'Equipes', larguras: [130] },
    { id: 'status', titulo: 'Status', largura: '130px', esqueleto: 'chip', larguras: [54] },
    { id: 'criado', titulo: 'Criado em', largura: '120px', larguras: [76] },
    {
      id: 'acoes',
      titulo: 'Ações',
      tituloOculto: true,
      largura: '232px',
      tipo: 'botoes',
      larguras: [190],
    },
  ];
  protected readonly porId = ({ id }: UsuarioDaEmpresa) => id;
  protected readonly dataCurta = dataCurta;

  protected cadastrar(): void {
    this.dialogosDeEquipe.cadastrarMembro().subscribe((novo) => {
      this.usuarios.update((atuais) => [...(atuais ?? []), novo].sort(porNome));
      // Sem filtros e na página certa, para quem cadastrou ver a pessoa na lista.
      this.limparFiltros();
      const posicao = this.todos().findIndex(({ id }) => id === novo.id);
      this.pagina.set(Math.floor(posicao / ITENS_POR_PAGINA) + 1);
    });
  }

  protected criarEquipe(): void {
    this.dialogosDeEquipe.criarEquipe().subscribe();
  }

  protected redefinirSenha(usuario: UsuarioDaEmpresa): void {
    this.dialogosDeEquipe.redefinirSenha(usuario).subscribe();
  }

  protected alterarSituacao(usuario: UsuarioDaEmpresa): void {
    const { id, nome, ativo, equipes, papelSistema } = usuario;
    const primeiro = primeiroNome(nome);
    const semEquipe = !equipes.length && papelSistema !== 'Admin';
    const volta = `${primeiro} volta a entrar com o mesmo e-mail e a mesma senha.`;

    this.dialogos
      .confirmar({
        titulo: ativo ? `Desativar ${nome}?` : `Ativar ${nome}?`,
        detalhe: ativo
          ? `${primeiro} não consegue mais entrar na Gestia. O que registrou continua nas equipes, e você pode ativar o acesso de novo quando quiser.`
          : semEquipe
            ? `${volta} Como não está em nenhuma equipe, adicione a pessoa a uma depois.`
            : volta,
        confirmar: ativo ? 'Desativar usuário' : 'Ativar usuário',
        andamento: ativo ? 'Desativando…' : 'Ativando…',
        perigo: ativo,
        executar: () =>
          this.service.alterarSituacao(id, !ativo).pipe(tap((salvo) => this.trocar(salvo))),
      })
      .subscribe((confirmou) => {
        if (!confirmou) return;
        this.notificacao.sucesso(ativo ? 'Usuário desativado' : 'Usuário ativado', {
          detalhe: ativo ? `${nome} não consegue mais entrar.` : `${nome} já pode entrar.`,
        });
      });
  }

  protected limparFiltros(): void {
    this.busca.setValue('');
    this.situacao.setValue('todos');
  }

  private trocar(salvo: UsuarioDaEmpresa): void {
    this.usuarios.update((atuais) => atuais?.map((u) => (u.id === salvo.id ? salvo : u)));
  }
}

function descreverEquipes({ papelSistema, equipes }: UsuarioDaEmpresa): string {
  if (papelSistema === 'Admin') return 'Admin da empresa';
  return equipes.map(({ nome }) => nome).join(', ') || 'Nenhuma';
}
