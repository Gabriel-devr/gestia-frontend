import type { Acao } from './acao';
import type { Id } from './comum';
import type { Decisao } from './decisao';
import type { Documento } from './documento';

export interface PainelEquipe {
  equipeId: Id;
  equipeNome: string;
  totais: {
    decisoesPendentes: number;
    acoesAtrasadas: number;
    acoesEmAndamento: number;
    documentosComErro: number;
  };
  decisoesPendentes: Decisao[];
  acoesAtrasadas: Acao[];
  acoesEmAndamento: Acao[];
  documentosComErro: Documento[];
}

export interface PainelEmpresa {
  totais: {
    usuarios: number;
    equipes: number;
    documentos: number;
    documentosNoMes: number;
    consultasNoMes: number;
    decisoesNoMes: number;
  };
  documentosComErro: Documento[];
}
