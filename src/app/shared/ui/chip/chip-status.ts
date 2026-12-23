import { Component, computed, input } from '@angular/core';
import type {
  PapelEquipe,
  PapelSistema,
  StatusAcao,
  StatusDecisao,
  StatusDocumento,
  StatusIndexacao,
  StatusOrganizacao,
} from '@core/models';
import type { NomeIcone } from '../icone/icones';
import { Chip, type TomChip } from './chip';

/** `Atrasada` não é um status da API: é a ação em aberto com o prazo vencido. */
export type StatusExibido =
  | StatusDecisao
  | StatusAcao
  | 'Atrasada'
  | StatusDocumento
  | StatusIndexacao
  | StatusOrganizacao
  | PapelEquipe
  | Exclude<PapelSistema, 'Usuario'>;

interface Aparencia {
  rotulo: string;
  tom: TomChip;
  icone?: NomeIcone;
}

/** Os enums não repetem valores entre si, então um mapa só atende a todos. */
const APARENCIAS: Record<StatusExibido, Aparencia> = {
  Rascunho: { rotulo: 'Rascunho', tom: 'neutro' },
  AguardandoAprovacao: { rotulo: 'Aguardando aprovação', tom: 'aviso' },
  Aprovada: { rotulo: 'Aprovada', tom: 'sucesso' },
  Rejeitada: { rotulo: 'Rejeitada', tom: 'erro' },
  EmRevisao: { rotulo: 'Em revisão', tom: 'info' },

  Aberta: { rotulo: 'Aberta', tom: 'neutro' },
  EmAndamento: { rotulo: 'Em andamento', tom: 'info' },
  Concluida: { rotulo: 'Concluída', tom: 'sucesso' },
  Cancelada: { rotulo: 'Cancelada', tom: 'neutro' },
  Atrasada: { rotulo: 'Atrasada', tom: 'erro', icone: 'alerta' },

  Vigente: { rotulo: 'Vigente', tom: 'sucesso' },
  Substituido: { rotulo: 'Substituído', tom: 'aviso' },
  Revogado: { rotulo: 'Revogado', tom: 'erro' },

  Pendente: { rotulo: 'Pendente', tom: 'neutro' },
  Processando: { rotulo: 'Processando', tom: 'info', icone: 'carregando' },
  Indexado: { rotulo: 'Indexado', tom: 'sucesso' },
  Erro: { rotulo: 'Erro', tom: 'erro', icone: 'alerta' },

  Ativa: { rotulo: 'Ativa', tom: 'sucesso' },
  Suspensa: { rotulo: 'Suspensa', tom: 'erro' },

  Diretor: { rotulo: 'Diretor', tom: 'contorno' },
  Colaborador: { rotulo: 'Colaborador', tom: 'contorno' },
  Admin: { rotulo: 'Admin', tom: 'contorno' },
  SuperAdmin: { rotulo: 'SuperAdmin', tom: 'contorno' },
};

export function rotuloDoStatus(status: StatusExibido): string {
  return APARENCIAS[status].rotulo;
}

/** `<app-chip-status [status]="decisao.status" />` */
@Component({
  selector: 'app-chip-status',
  imports: [Chip],
  template: `<app-chip [tom]="aparencia().tom" [icone]="aparencia().icone">{{
    aparencia().rotulo
  }}</app-chip>`,
  styles: `
    :host {
      display: inline-flex;
      border-radius: var(--raio-pilula);
    }
  `,
})
export class ChipStatus {
  readonly status = input.required<StatusExibido>();
  protected readonly aparencia = computed(() => APARENCIAS[this.status()]);
}
