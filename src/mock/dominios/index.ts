import type { Rota } from '../servidor/roteador';
import { rotasAcesso } from './acesso';
import { rotasAcoes } from './acoes';
import { rotasConsultas } from './consultas';
import { rotasDecisoes } from './decisoes';
import { rotasDocumentos } from './documentos';
import { rotasEquipes } from './equipes';
import { rotasPaineis } from './paineis';
import { rotasPlataforma } from './plataforma';
import { rotasRelatorios } from './relatorios';
import { rotasUsuarios } from './usuarios';

export const ROTAS: readonly Rota[] = [
  ...rotasAcesso,
  ...rotasPlataforma,
  ...rotasEquipes,
  ...rotasUsuarios,
  ...rotasDocumentos,
  ...rotasConsultas,
  ...rotasDecisoes,
  ...rotasAcoes,
  ...rotasRelatorios,
  ...rotasPaineis,
];
