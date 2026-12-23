import { Component, computed, inject } from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatSelectModule } from '@angular/material/select';
import type { EmpresaDaPlataforma, StatusOrganizacao } from '@core/models';
import { NotificacaoService } from '@core/notificacoes/notificacao.service';
import { Botao } from '@shared/ui/botao/botao';
import { CabecalhoPagina } from '@shared/ui/cabecalho/cabecalho-pagina';
import { Campo } from '@shared/ui/campo/campo';
import { Entrada } from '@shared/ui/campo/entrada';
import { Selecao } from '@shared/ui/campo/selecao';
import { ChipStatus } from '@shared/ui/chip/chip-status';
import { Dialogos } from '@shared/ui/dialogo/dialogos';
import { EstadoErro } from '@shared/ui/estados/estado-erro';
import { EstadoVazio } from '@shared/ui/estados/estado-vazio';
import { SemResultado } from '@shared/ui/estados/sem-resultado';
import { Celula } from '@shared/ui/tabela/celula';
import { Paginacao } from '@shared/ui/tabela/paginacao';
import { type Coluna, Tabela } from '@shared/ui/tabela/tabela';
import { paginar } from '@shared/util/paginar';
import { dataCurta } from '@shared/util/tempo';
import { contar, encontra } from '@shared/util/texto';
import { tap } from 'rxjs';
import { EmpresasService } from './data-access/empresas.service';

type Filtro = 'Todas' | StatusOrganizacao;

/** O SuperAdmin vê só o cadastro e os contadores de cada empresa, nunca o conteúdo dela. */
@Component({
  selector: 'app-empresas',
  imports: [
    Botao,
    CabecalhoPagina,
    Campo,
    Celula,
    ChipStatus,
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
  templateUrl: './empresas.html',
  styleUrl: './empresas.scss',
})
export class Empresas {
  private readonly service = inject(EmpresasService);
  private readonly dialogos = inject(Dialogos);
  private readonly notificacao = inject(NotificacaoService);

  protected readonly empresas = rxResource({ stream: () => this.service.listar() });
  private readonly todas = computed(() => (this.empresas.hasValue() ? this.empresas.value() : []));
  protected readonly falhou = computed(() => !!this.empresas.error() && !this.empresas.isLoading());
  protected readonly vazia = computed(() => this.empresas.hasValue() && !this.todas().length);

  protected readonly busca = new FormControl('', { nonNullable: true });
  protected readonly status = new FormControl<Filtro>('Todas', { nonNullable: true });
  private readonly termo = toSignal(this.busca.valueChanges, { initialValue: '' });
  private readonly statusAtual = toSignal(this.status.valueChanges, {
    initialValue: 'Todas' as Filtro,
  });

  /** O CNPJ é encontrado com ou sem a pontuação. */
  protected readonly filtradas = computed(() => {
    const status = this.statusAtual();
    return this.todas().filter(
      (empresa) =>
        (status === 'Todas' || empresa.status === status) &&
        encontra(this.termo(), empresa.nome, empresa.cnpj, empresa.cnpj.replace(/\W/g, '')),
    );
  });
  private readonly paginado = paginar(
    this.filtradas,
    computed(() => `${this.statusAtual()}|${this.termo()}`),
  );
  protected readonly pagina = this.paginado.pagina;
  protected readonly visiveis = this.paginado.visiveis;

  protected readonly resumo = computed(() => {
    const total = this.filtradas().length;
    switch (this.statusAtual()) {
      case 'Ativa':
        return contar(total, 'empresa ativa', 'empresas ativas');
      case 'Suspensa':
        return contar(total, 'empresa suspensa', 'empresas suspensas');
      default:
        return contar(total, 'empresa', 'empresas');
    }
  });
  protected readonly semResultado = computed(() => {
    const termo = this.termo().trim();
    const situacao = this.statusAtual() === 'Ativa' ? 'ativa' : 'suspensa';
    if (!termo) return { texto: `Nenhuma empresa está ${situacao}.`, acao: 'Ver todas' };
    return this.statusAtual() === 'Todas'
      ? {
          texto: `Nada com “${termo}” no nome ou no CNPJ. Confira a escrita ou limpe a busca.`,
          acao: 'Limpar busca',
        }
      : {
          texto: `Nada com “${termo}” entre as ${situacao}s. Limpe os filtros para ver todas.`,
          acao: 'Limpar filtros',
        };
  });

  protected readonly colunas: Coluna[] = [
    {
      id: 'empresa',
      titulo: 'Empresa',
      largura: '222px',
      larguras: [150, 130, 160, 120, 110, 100, 140, 125],
    },
    { id: 'cnpj', titulo: 'CNPJ', largura: '178px', larguras: [126] },
    { id: 'status', titulo: 'Status', largura: '118px', esqueleto: 'chip', larguras: [56] },
    { id: 'cadastro', titulo: 'Cadastro', largura: '118px', larguras: [76] },
    { id: 'usuarios', titulo: 'Usuários', largura: '104px', tipo: 'numero', larguras: [18] },
    { id: 'documentos', titulo: 'Documentos', largura: '114px', tipo: 'numero', larguras: [24] },
    {
      id: 'consultas',
      titulo: 'Consultas no mês',
      largura: '136px',
      tipo: 'numero',
      larguras: [26],
    },
    { id: 'acoes', titulo: 'Ações', tituloOculto: true, tipo: 'botoes', larguras: [70] },
  ];
  protected readonly porId = ({ id }: EmpresaDaPlataforma) => id;
  protected readonly dataCurta = dataCurta;

  protected alterarStatus({ id, nome, status }: EmpresaDaPlataforma): void {
    const suspender = status === 'Ativa';
    this.dialogos
      .confirmar({
        titulo: suspender ? `Suspender a ${nome}?` : `Ativar a ${nome}?`,
        detalhe: suspender
          ? 'Ninguém da empresa consegue entrar enquanto ela estiver suspensa. Os dados ficam preservados, e você pode reativar quando quiser.'
          : 'As pessoas da empresa voltam a entrar e encontram os dados como estavam antes da suspensão.',
        confirmar: suspender ? 'Suspender empresa' : 'Ativar empresa',
        andamento: suspender ? 'Suspendendo…' : 'Ativando…',
        perigo: suspender,
        executar: () =>
          this.service
            .alterarStatus(id, suspender ? 'Suspensa' : 'Ativa')
            .pipe(tap((salva) => this.trocar(salva))),
      })
      .subscribe((confirmou) => {
        if (!confirmou) return;
        this.notificacao.sucesso(suspender ? 'Empresa suspensa' : 'Empresa ativada', {
          detalhe: suspender ? `Ninguém da ${nome} consegue entrar.` : `A ${nome} já pode entrar.`,
        });
      });
  }

  protected limparFiltros(): void {
    this.busca.setValue('');
    this.status.setValue('Todas');
  }

  private trocar(salva: EmpresaDaPlataforma): void {
    this.empresas.update((atuais) => atuais?.map((e) => (e.id === salva.id ? salva : e)));
  }
}
