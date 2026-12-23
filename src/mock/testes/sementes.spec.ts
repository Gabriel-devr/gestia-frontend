import type {
  Acao,
  Consulta,
  Decisao,
  Documento,
  EmpresaDaPlataforma,
  EquipeResumo,
  PainelEmpresa,
  Relatorio,
  RelatorioResumo,
  UsuarioDaEmpresa,
} from '@core/models';
import { dia, diaDe, noDesign } from '../banco/datas';
import { EQUIPE } from '../banco/sementes/ids';
import { configurarMock, entrarComo } from './api-de-teste';

const COMPRAS = `/equipes/${EQUIPE.compras}` as const;
const JURIDICO = `/equipes/${EQUIPE.juridico}` as const;

/** O que as telas do design mostram e que uma mudança nas sementes quebraria sem ninguém notar. */
describe('sementes: iguais às telas do design', () => {
  beforeEach(configurarMock);

  it('Assistente: histórico, sugestões e a resposta sobre aditivos', async () => {
    const rafael = await entrarComo('rafael');
    const historico = await rafael.get<Consulta[]>(`${COMPRAS}/consultas`);
    expect(historico.map((c) => [c.pergunta, c.citacoes.length])).toEqual([
      ['Quem aprova um aditivo de contrato?', 2],
      ['Qual é o limite de diária em viagem internacional?', 0],
      ['Quantas cotações uma compra acima de R$ 10 mil exige?', 1],
      ['Compra de cimento por contrato anual é permitida?', 2],
    ]);
    expect(historico[0]?.resposta).toBe(
      'O gestor do contrato aprova aditivos de até R$ 50 mil, sem revisão jurídica. [1] Acima desse valor, o aditivo vai para o Jurídico, que tem até 5 dias úteis para emitir parecer. [2]',
    );
    expect(await rafael.get<string[]>(`${COMPRAS}/consultas/sugestoes`)).toHaveLength(3);
    const documentos = await rafael.get<Documento[]>(`${COMPRAS}/documentos`);
    const vigentes = documentos.filter(
      (d) => d.status === 'Vigente' && d.statusIndexacao === 'Indexado',
    );
    expect(vigentes).toHaveLength(9);
  });

  it('Minhas ações: prazos em volta de hoje, em duas equipes', async () => {
    const rafael = await entrarComo('rafael');
    const acoes = await rafael.get<Acao[]>('/acoes/minhas');
    const prazos = acoes.map((a) => a.prazo).sort();
    expect(prazos).toEqual([dia(-4), dia(-1), dia(1), dia(2), dia(17), dia(24)]);
    expect(new Set(acoes.map((a) => a.equipeNome)).size).toBe(2);
  });

  it('Minhas decisões: quatro, com uma aguardando', async () => {
    const rafael = await entrarComo('rafael');
    const eu = await rafael.get<{ id: string }>('/me');
    const minhas = await rafael.get<Decisao[]>(`${COMPRAS}/decisoes?propostaPorId=${eu.id}`);
    expect(minhas.map((d) => d.status)).toEqual([
      'AguardandoAprovacao',
      'Rejeitada',
      'Aprovada',
      'Aprovada',
    ]);
  });

  it('Jurídico: decisões, documentos e relatórios', async () => {
    const marina = await entrarComo('marina');
    const decisoes = await marina.get<Decisao[]>(`${JURIDICO}/decisoes`);
    const com = (status: string) => decisoes.filter((d) => d.status === status).length;
    expect([com('AguardandoAprovacao'), com('Aprovada'), com('Rejeitada')]).toEqual([3, 12, 2]);
    expect(await marina.get<Documento[]>(`${JURIDICO}/documentos`)).toHaveLength(19);
    expect(await marina.get<RelatorioResumo[]>(`${JURIDICO}/relatorios`)).toHaveLength(4);

    const { numeros } = await marina.post<Relatorio>(`${JURIDICO}/relatorios`, {
      periodoInicio: diaDe(noDesign('2026-12-01')),
      periodoFim: dia(),
    });
    expect(numeros).toEqual({
      decisoesPropostas: 6,
      decisoesAprovadas: 3,
      decisoesAguardando: 3,
      acoes: 7,
      acoesConcluidas: 1,
      acoesAtrasadas: 2,
      documentosEnviados: 2,
    });
  });

  it('Admin: totais da empresa, equipes e pessoas', async () => {
    const helena = await entrarComo('helena');
    const painel = await helena.get<PainelEmpresa>('/empresa/painel');
    expect(painel.totais).toMatchObject({
      usuarios: 42,
      equipes: 3,
      documentos: 60,
      consultasNoMes: 214,
    });
    expect(painel.documentosComErro).toHaveLength(3);
    const equipes = await helena.get<EquipeResumo[]>('/equipes');
    expect(equipes.map((e) => [e.nome, e.diretores[0]?.nome, e.totalMembros])).toEqual([
      ['Compras', 'Beatriz Lemos', 11],
      ['Engenharia de Projetos', 'André Sales', 23],
      ['Jurídico', 'Marina Couto', 8],
    ]);
    const usuarios = await helena.get<UsuarioDaEmpresa[]>('/usuarios');
    expect(usuarios.slice(0, 8).map((u) => u.nome.split(' ')[0])).toEqual([
      'André',
      'Beatriz',
      'Bruno',
      'Camila',
      'Daniela',
      'Eduardo',
      'Fábio',
      'Helena',
    ]);
  });

  it('SuperAdmin: doze empresas, duas suspensas', async () => {
    const carlos = await entrarComo('carlos');
    const empresas = await carlos.get<EmpresaDaPlataforma[]>('/plataforma/empresas');
    expect(empresas).toHaveLength(12);
    expect(empresas.filter((e) => e.status === 'Suspensa')).toHaveLength(2);
    expect(empresas[0]).toMatchObject({
      nome: 'Aurora Engenharia',
      totalUsuarios: 42,
      totalDocumentos: 60,
      consultasNoMes: 214,
    });
    expect(empresas[1]).toMatchObject({ totalUsuarios: 9, totalDocumentos: 31 });
  });
});
