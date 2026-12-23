import type { Acao, Consulta, Decisao, PainelEquipe, Relatorio } from '@core/models';
import { dia } from '../banco/datas';
import { ACAO, DECISAO, EQUIPE, PESSOA } from '../banco/sementes/ids';
import {
  type ClienteDeTeste,
  configurarMock,
  entrarComo,
  problemaDe,
  statusDe,
} from './api-de-teste';

const OPERACOES = `/equipes/${EQUIPE.operacoes}` as const;

describe('mock: da pergunta à ação', () => {
  let renata: ClienteDeTeste;
  let diego: ClienteDeTeste;

  beforeEach(async () => {
    configurarMock();
    renata = await entrarComo('renata@cedro.example');
    diego = await entrarComo('diego@cedro.example');
  });

  const propor = (quem: ClienteDeTeste, dados = {}) =>
    quem.post<Decisao>(`${OPERACOES}/decisoes`, {
      titulo: 'Título',
      contexto: 'Contexto',
      alternativas: '',
      justificativa: 'Porque sim',
      trechoIds: [],
      ...dados,
    });

  it('percorre o fluxo inteiro, com os nomes de equipe e pessoas', async () => {
    const consulta = await diego.post<Consulta>(`${OPERACOES}/consultas`, {
      pergunta: 'Qual é o prazo para pedir a devolução de uma mercadoria?',
    });
    expect(consulta.encontrouEvidencia).toBe(true);
    expect(consulta.resposta).toContain('[1]');
    expect(consulta.citacoes[0]?.documentoTitulo).toContain('(v3)');

    const proposta = await propor(diego, {
      trechoIds: consulta.citacoes.map((c) => c.trechoId),
      consultaOrigemId: consulta.id,
    });
    expect(proposta).toMatchObject({
      status: 'AguardandoAprovacao',
      equipeNome: 'Operações',
      propostaPor: { nome: 'Diego Martins' },
      avaliadaPor: null,
    });
    expect(proposta.fontes).toHaveLength(consulta.citacoes.length);

    const aprovada = await renata.post<Decisao>(`${OPERACOES}/decisoes/${proposta.id}/aprovar`, {
      comentario: 'Pode seguir.',
    });
    expect(aprovada).toMatchObject({
      status: 'Aprovada',
      avaliadaPor: { nome: 'Renata Lopes' },
      comentarioAvaliacao: 'Pode seguir.',
    });

    const acao = await renata.post<Acao>(`${OPERACOES}/acoes`, {
      titulo: 'Atualizar o cartaz do balcão',
      descricao: '',
      responsavelId: PESSOA.diego,
      prazo: dia(3),
      decisaoId: proposta.id,
    });
    expect(acao).toMatchObject({
      equipeNome: 'Operações',
      responsavel: { nome: 'Diego Martins' },
      criadaPor: { nome: 'Renata Lopes' },
      decisao: { id: proposta.id, titulo: 'Título' },
    });

    const minhas = await diego.get<Acao[]>('/acoes/minhas');
    expect(minhas.map((a) => a.id)).toContain(acao.id);

    const concluida = await diego.patch<Acao>(`${OPERACOES}/acoes/${acao.id}/status`, {
      status: 'Concluida',
    });
    expect(concluida.concluidaEm).not.toBeNull();

    const relatorio = await renata.post<Relatorio>(`${OPERACOES}/relatorios`, {
      periodoInicio: dia(-1),
      periodoFim: dia(),
    });
    expect(relatorio.conteudoMarkdown).toContain('Atualizar o cartaz do balcão');
    expect(relatorio.fontes.length).toBeGreaterThan(0);
  });

  it('diz que não encontrou quando faltam evidências', async () => {
    const consulta = await diego.post<Consulta>(`${OPERACOES}/consultas`, {
      pergunta: 'Qual é a política de férias?',
    });
    expect(consulta).toMatchObject({ encontrouEvidencia: false, citacoes: [] });
  });

  it('o proponente não avalia a própria decisão, mesmo sendo Diretor', async () => {
    const base = `${OPERACOES}/decisoes/${DECISAO.limitePeso}` as const;
    expect((await problemaDe(renata.post(`${base}/aprovar`))).codigo).toBe('proponente_nao_avalia');
    expect(await statusDe(renata.post(`${base}/rejeitar`, { comentario: 'x' }))).toBe(403);
  });

  it('Colaborador e Admin não aprovam; o Admin também não propõe', async () => {
    const marcos = await entrarComo('marcos@cedro.example');
    const camila = await entrarComo('camila@cedro.example');
    const aprovar = `${OPERACOES}/decisoes/${DECISAO.corteAntecipado}/aprovar` as const;
    expect(await statusDe(marcos.post(aprovar))).toBe(403);
    // Dirige Qualidade, mas em Operações é colaboradora.
    expect(await statusDe(camila.post(aprovar))).toBe(403);
    expect(await statusDe(propor(marcos))).toBe(403);
  });

  it('exige comentário para rejeitar e avalia uma vez só', async () => {
    const base = `${OPERACOES}/decisoes/${DECISAO.corteAntecipado}` as const;
    expect(await statusDe(renata.post(`${base}/rejeitar`, { comentario: ' ' }))).toBe(400);
    await renata.post(`${base}/rejeitar`, { comentario: 'Agora não.' });
    expect(await statusDe(renata.post(`${base}/aprovar`))).toBe(409);
  });

  it('só gera ação de decisão aprovada, com prazo futuro e alguém da equipe', async () => {
    const criar = (dados: object) =>
      problemaDe(
        renata.post(`${OPERACOES}/acoes`, {
          titulo: 'Ação',
          descricao: '',
          responsavelId: PESSOA.diego,
          prazo: dia(1),
          ...dados,
        }),
      ).then((p) => [p.status, Object.keys(p.errors ?? {})]);

    expect(await criar({ decisaoId: DECISAO.corteAntecipado })).toEqual([400, ['decisaoId']]);
    expect(await criar({ prazo: dia(-1) })).toEqual([400, ['prazo']]);
    expect(await criar({ responsavelId: PESSOA.paulo })).toEqual([400, ['responsavelId']]);
  });

  it('o Colaborador só mexe nas próprias ações e não cria', async () => {
    const mudar = (id: string) =>
      diego.patch<Acao>(`${OPERACOES}/acoes/${id}/status`, { status: 'EmAndamento' });
    expect((await mudar(ACAO.sinalizarDoca)).status).toBe('EmAndamento');
    expect(await statusDe(mudar(ACAO.atualizarFormulario))).toBe(403);
    expect(await statusDe(diego.post(`${OPERACOES}/acoes`, {}))).toBe(403);
  });

  it('o histórico do Colaborador traz só as perguntas dele', async () => {
    const nomes = async (quem: ClienteDeTeste) => [
      ...new Set((await quem.get<Consulta[]>(`${OPERACOES}/consultas`)).map((c) => c.usuario.nome)),
    ];
    expect(await nomes(diego)).toEqual(['Diego Martins']);
    expect((await nomes(renata)).sort()).toEqual(['Camila Duarte', 'Diego Martins']);
  });

  it('o painel conta o que está nas listas', async () => {
    const painel = await renata.get<PainelEquipe>(`${OPERACOES}/painel`);
    expect(painel.totais).toEqual({
      decisoesPendentes: 3,
      acoesAtrasadas: 1,
      acoesEmAndamento: 1,
      documentosComErro: 1,
    });
    expect(await statusDe(diego.get(`${OPERACOES}/painel`))).toBe(403);
  });

  it('entrega cópias, para uma tela não alterar o banco sem querer', async () => {
    const [primeira] = await diego.get<Decisao[]>(`${OPERACOES}/decisoes`);
    const titulo = primeira?.titulo;
    if (primeira) primeira.titulo = 'Alterado na tela';
    const [denovo] = await diego.get<Decisao[]>(`${OPERACOES}/decisoes`);
    expect(denovo?.titulo).toBe(titulo);
  });
});
