import { formatDate } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '@core/auth/auth.service';
import type { PainelEmpresa } from '@core/models';
import { DialogosDeEquipe } from '@shared/equipes/dialogos-de-equipe';
import { Botao } from '@shared/ui/botao/botao';
import { CabecalhoPagina } from '@shared/ui/cabecalho/cabecalho-pagina';
import { CabecalhoPainel } from '@shared/ui/cabecalho/cabecalho-painel';
import { TituloSecao } from '@shared/ui/cabecalho/titulo-secao';
import { CardMetrica } from '@shared/ui/cards/card-metrica';
import { Esqueleto } from '@shared/ui/estados/esqueleto';
import { EsqueletoCardMetrica } from '@shared/ui/estados/esqueletos-card';
import { EstadoErro } from '@shared/ui/estados/estado-erro';
import { EstadoVazio } from '@shared/ui/estados/estado-vazio';
import { Celula } from '@shared/ui/tabela/celula';
import { CelulaTitulo } from '@shared/ui/tabela/celula-titulo';
import { type Coluna, Tabela } from '@shared/ui/tabela/tabela';
import { saudar } from '@shared/util/saudacao';
import { dataCurta } from '@shared/util/tempo';
import { primeiroNome } from '@shared/util/texto';
import { PainelEmpresaService } from './data-access/painel-empresa.service';

/** Primeira tela do Admin: o tamanho da empresa, o uso no mês e o que falhou na indexação. */
@Component({
  selector: 'app-painel-da-empresa',
  imports: [
    Botao,
    CabecalhoPagina,
    CabecalhoPainel,
    CardMetrica,
    Celula,
    CelulaTitulo,
    Esqueleto,
    EsqueletoCardMetrica,
    EstadoErro,
    EstadoVazio,
    RouterLink,
    Tabela,
    TituloSecao,
  ],
  templateUrl: './painel-empresa.html',
  styleUrl: './painel-empresa.scss',
})
export class PainelDaEmpresa {
  private readonly service = inject(PainelEmpresaService);
  private readonly dialogos = inject(DialogosDeEquipe);
  private readonly router = inject(Router);
  private readonly usuario = inject(AuthService).usuario;

  protected readonly painel = rxResource({ stream: () => this.service.obter() });
  protected readonly dados = computed(() =>
    this.painel.hasValue() && !this.painel.isLoading() ? this.painel.value() : null,
  );
  protected readonly mes = mesPorExtenso(new Date());

  protected readonly titulo = computed(() => {
    const nome = this.usuario()?.nome ?? '';
    return this.dados()?.totais.equipes ? saudar(nome) : `Boas-vindas, ${primeiroNome(nome)}`;
  });
  protected readonly descricao = computed(() => {
    const dados = this.dados();
    if (!dados) return '';
    return dados.totais.equipes
      ? resumirErros(dados)
      : `Os números da ${this.usuario()?.organizacaoNome} aparecem aqui com o uso.`;
  });
  protected readonly notaDecisoes = computed(() => {
    const equipes = this.dados()?.totais.equipes ?? 0;
    if (equipes === 0) return 'Nenhuma equipe';
    return equipes === 1 ? 'Em 1 equipe' : `Nas ${equipes} equipes`;
  });

  protected readonly colunas: Coluna[] = [
    {
      id: 'documento',
      titulo: 'Documento',
      largura: '300px',
      esqueleto: 'titulo',
      larguras: [150, 210, 180],
      largurasApoio: [50],
    },
    { id: 'equipe', titulo: 'Equipe', largura: '190px', larguras: [100] },
    {
      id: 'erro',
      titulo: 'O que houve',
      esqueleto: 'titulo',
      larguras: [300],
      largurasApoio: [130],
    },
    { id: 'enviado', titulo: 'Enviado em', largura: '112px', larguras: [76] },
    {
      id: 'acoes',
      titulo: 'Ações',
      tituloOculto: true,
      largura: '140px',
      tipo: 'botoes',
      larguras: [102],
    },
  ];
  protected readonly dataCurta = dataCurta;

  protected criarEquipe(): void {
    this.dialogos
      .criarEquipe()
      .subscribe(({ id }) => void this.router.navigate(['/empresa/equipes', id]));
  }
}

function resumirErros({ documentosComErro }: PainelEmpresa): string {
  const total = documentosComErro.length;
  if (total === 0) return 'Nenhum documento com erro de indexação.';
  return total === 1
    ? '1 documento falhou na indexação e ainda não aparece nas respostas.'
    : `${total} documentos falharam na indexação e ainda não aparecem nas respostas.`;
}

/** "Dezembro de 2026" */
function mesPorExtenso(data: Date): string {
  const mes = formatDate(data, "MMMM 'de' y", 'pt-BR');
  return mes.charAt(0).toUpperCase() + mes.slice(1);
}
