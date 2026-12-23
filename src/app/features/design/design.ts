import { Component, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatMenuModule } from '@angular/material/menu';
import { MatSelectModule } from '@angular/material/select';
import {
  STATUS_ACAO,
  STATUS_DECISAO,
  STATUS_DOCUMENTO,
  STATUS_INDEXACAO,
  STATUS_ORGANIZACAO,
  TIPOS_DOCUMENTO,
} from '@core/models';
import { NotificacaoService } from '@core/notificacoes/notificacao.service';
import { type Aba, Abas } from '@shared/ui/abas/abas';
import { Alerta } from '@shared/ui/alerta/alerta';
import { Avatar } from '@shared/ui/avatar/avatar';
import { Botao, type VarianteBotao } from '@shared/ui/botao/botao';
import { BotaoIcone } from '@shared/ui/botao/botao-icone';
import { CabecalhoPagina } from '@shared/ui/cabecalho/cabecalho-pagina';
import { CabecalhoPainel } from '@shared/ui/cabecalho/cabecalho-painel';
import { CaixaSelecao } from '@shared/ui/caixa-selecao/caixa-selecao';
import { Campo } from '@shared/ui/campo/campo';
import { Entrada } from '@shared/ui/campo/entrada';
import { Selecao } from '@shared/ui/campo/selecao';
import { CardDecisao } from '@shared/ui/cards/card-decisao';
import { CardMetrica } from '@shared/ui/cards/card-metrica';
import { ChipStatus, type StatusExibido } from '@shared/ui/chip/chip-status';
import { CardFonte } from '@shared/ui/citacao/card-fonte';
import { FonteVinculada } from '@shared/ui/citacao/fonte-vinculada';
import { Marcador } from '@shared/ui/citacao/marcador';
import { PainelTrecho } from '@shared/ui/citacao/painel-trecho';
import { RespostaCarregando } from '@shared/ui/citacao/resposta-carregando';
import { RespostaComFontes } from '@shared/ui/citacao/resposta-com-fontes';
import { SemEvidencia } from '@shared/ui/citacao/sem-evidencia';
import { Dialogos } from '@shared/ui/dialogo/dialogos';
import { Dica } from '@shared/ui/dica/dica';
import { EsqueletoCardDecisao, EsqueletoCardMetrica } from '@shared/ui/estados/esqueletos-card';
import { EstadoErro } from '@shared/ui/estados/estado-erro';
import { EstadoVazio } from '@shared/ui/estados/estado-vazio';
import { SemResultado } from '@shared/ui/estados/sem-resultado';
import { Icone } from '@shared/ui/icone/icone';
import { NOMES_ICONES } from '@shared/ui/icone/icones';
import { Celula } from '@shared/ui/tabela/celula';
import { CelulaTitulo } from '@shared/ui/tabela/celula-titulo';
import { Paginacao } from '@shared/ui/tabela/paginacao';
import { type Coluna, type Ordem, Tabela } from '@shared/ui/tabela/tabela';
import { delay, of } from 'rxjs';
import { DialogoExemplo } from './dialogo-exemplo';
import { CORES, DECISAO, DOCUMENTOS, FONTE_SUBSTITUIDA, FONTES, RESPOSTA, TIPOS } from './exemplos';

/** Catálogo dos tokens e componentes, só em desenvolvimento: http://localhost:4200/_design */
@Component({
  selector: 'app-design',
  imports: [
    Abas,
    Alerta,
    Avatar,
    Botao,
    BotaoIcone,
    CabecalhoPagina,
    CabecalhoPainel,
    CaixaSelecao,
    Campo,
    CardDecisao,
    CardFonte,
    CardMetrica,
    Celula,
    CelulaTitulo,
    ChipStatus,
    Dica,
    Entrada,
    EsqueletoCardDecisao,
    EsqueletoCardMetrica,
    EstadoErro,
    EstadoVazio,
    FonteVinculada,
    Icone,
    Marcador,
    MatMenuModule,
    MatSelectModule,
    Paginacao,
    PainelTrecho,
    ReactiveFormsModule,
    RespostaCarregando,
    RespostaComFontes,
    Selecao,
    SemEvidencia,
    SemResultado,
    Tabela,
  ],
  templateUrl: './design.html',
  styleUrl: './design.scss',
})
export class Design {
  private readonly dialogos = inject(Dialogos);
  protected readonly notificacao = inject(NotificacaoService);

  protected readonly secoes = [
    ['cores', 'Cores'],
    ['tipografia', 'Tipografia'],
    ['forma', 'Espaço, forma e elevação'],
    ['botoes', 'Botões'],
    ['formulario', 'Formulário'],
    ['chips', 'Chips'],
    ['tabela', 'Abas e tabela'],
    ['cards', 'Cards e cabeçalhos'],
    ['citacoes', 'Citações e fontes'],
    ['estados', 'Carregando, vazio e erro'],
    ['flutuantes', 'Diálogo, toast, dica e menu'],
    ['icones', 'Ícones'],
  ];

  protected readonly cores = CORES;
  protected readonly tipos = TIPOS;
  protected readonly espacos = [4, 8, 12, 16, 24, 32, 48, 64, 96];
  protected readonly icones = NOMES_ICONES;
  protected readonly tiposDocumento = TIPOS_DOCUMENTO;

  protected readonly botoes: [VarianteBotao, string, string, string][] = [
    ['primario', 'Primário', 'Aprovar decisão', 'Aprovando…'],
    ['secundario', 'Secundário', 'Ver trecho completo', 'Carregando…'],
    ['texto', 'Texto', 'Cancelar', 'Cancelando…'],
    ['perigo', 'Perigo', 'Revogar documento', 'Revogando…'],
  ];

  protected readonly chips: [string, readonly StatusExibido[]][] = [
    ['Status da decisão', STATUS_DECISAO],
    ['Status da ação', [...STATUS_ACAO, 'Atrasada']],
    ['Vigência do documento', STATUS_DOCUMENTO],
    ['Indexação do documento', STATUS_INDEXACAO],
    ['Empresa', STATUS_ORGANIZACAO],
    ['Papel', ['Diretor', 'Colaborador', 'Admin']],
  ];

  protected readonly formulario = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    preenchido: new FormControl('marina.couto@aurora.com.br'),
    invalido: new FormControl('marina.couto@aurora', Validators.pattern(/\.\w+$/)),
    desabilitado: new FormControl({ value: '', disabled: true }),
    senha: new FormControl('', [Validators.required, Validators.minLength(8)]),
    senhaCurta: new FormControl('gestia', Validators.minLength(8)),
    tipo: new FormControl('Procedimento'),
    responsavel: new FormControl<string | null>(null, Validators.required),
    justificativa: new FormControl(
      'A política vigente exige revisão do Jurídico acima de R$ 50 mil. Este aditivo tem valor de R$ 82 mil.',
    ),
    busca: new FormControl(''),
  });

  protected readonly status = signal('AguardandoAprovacao');
  protected readonly abas: Aba[] = [
    { valor: 'AguardandoAprovacao', rotulo: 'Aguardando aprovação', contagem: 3 },
    { valor: 'Aprovada', rotulo: 'Aprovadas', contagem: 12 },
    { valor: 'Rejeitada', rotulo: 'Rejeitadas', contagem: 2 },
    { valor: 'Todas', rotulo: 'Todas', contagem: 17 },
  ];

  protected readonly colunas: Coluna[] = [
    { id: 'titulo', titulo: 'Título', esqueleto: 'titulo', ordenavel: true },
    { id: 'vigencia', titulo: 'Vigência', largura: '140px', esqueleto: 'chip' },
    { id: 'indexacao', titulo: 'Indexação', largura: '150px', esqueleto: 'chip' },
    { id: 'enviadoPor', titulo: 'Enviado por', largura: '200px' },
    { id: 'data', titulo: 'Data', largura: '140px', ordenavel: true },
    { id: 'acoes', titulo: 'Ações', largura: '60px', tituloOculto: true, esqueleto: 'acao' },
  ];
  protected readonly ordem = signal<Ordem | null>({ coluna: 'data', direcao: 'desc' });
  protected readonly documentos = computed(() => {
    const ordem = this.ordem();
    if (ordem?.coluna !== 'titulo') return DOCUMENTOS;
    const sinal = ordem.direcao === 'asc' ? 1 : -1;
    return [...DOCUMENTOS].sort((a, b) => sinal * a.titulo.localeCompare(b.titulo, 'pt-BR'));
  });
  protected readonly nenhum: typeof DOCUMENTOS = [];

  protected readonly decisao = DECISAO;
  protected readonly resposta = RESPOSTA;
  protected readonly fontes = FONTES;
  protected readonly fonteSubstituida = FONTE_SUBSTITUIDA;
  protected readonly aberta = signal<number | null>(null);

  constructor() {
    this.formulario.controls.invalido.markAsTouched();
    this.formulario.controls.senhaCurta.markAsTouched();
    this.formulario.controls.responsavel.markAsTouched();
  }

  protected confirmar(): void {
    this.dialogos
      .confirmar({
        titulo: 'Suspender a Aurora Engenharia?',
        detalhe:
          'Ninguém da empresa consegue entrar enquanto ela estiver suspensa. Os dados ficam guardados, e você pode reativar quando quiser.',
        confirmar: 'Suspender empresa',
        andamento: 'Suspendendo…',
        executar: () => of(null).pipe(delay(1500)),
      })
      .subscribe((confirmou) => {
        if (confirmou) this.notificacao.sucesso('Empresa suspensa');
      });
  }

  protected rejeitar(): void {
    this.dialogos.abrir(DialogoExemplo);
  }

  protected toast(tipo: 'sucesso' | 'erro' | 'info'): void {
    if (tipo === 'sucesso') {
      this.notificacao.sucesso('Decisão aprovada', {
        detalhe: 'Agora você pode criar ações a partir dela.',
        acao: { rotulo: 'Criar ação', executar: () => undefined },
      });
    } else if (tipo === 'erro') {
      this.notificacao.erro('O documento não foi enviado', {
        detalhe: 'O arquivo tem 24 MB e o limite é 20 MB.',
        acao: { rotulo: 'Escolher outro arquivo', executar: () => undefined },
      });
    } else {
      this.notificacao.info('Indexação em andamento', {
        detalhe: 'O assistente vai usar o documento quando ela terminar.',
      });
    }
  }
}
