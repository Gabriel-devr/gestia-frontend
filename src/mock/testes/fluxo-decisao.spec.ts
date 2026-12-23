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

const COMPRAS = `/equipes/${EQUIPE.compras}` as const;

describe('mock: da pergunta à ação', () => {
  let beatriz: ClienteDeTeste;
  let rafael: ClienteDeTeste;

  beforeEach(async () => {
    configurarMock();
    beatriz = await entrarComo('beatriz');
    rafael = await entrarComo('rafael');
  });

  const propor = (quem: ClienteDeTeste, dados = {}) =>
    quem.post<Decisao>(`${COMPRAS}/decisoes`, {
      titulo: 'Título',
      contexto: 'Contexto',
      alternativas: '',
      justificativa: 'Porque sim',
      trechoIds: [],
      ...dados,
    });

  it('percorre o fluxo inteiro, com os nomes de equipe e pessoas', async () => {
    const consulta = await rafael.post<Consulta>(`${COMPRAS}/consultas`, {
      pergunta: 'Quem aprova um aditivo de contrato?',
    });
    expect(consulta.encontrouEvidencia).toBe(true);
    expect(consulta.resposta).toContain('[1]');
    expect(consulta.citacoes[0]).toMatchObject({
      documentoTitulo: 'Procedimento de Gestão de Contratos',
      vigencia: 'Vigente',
      pagina: 4,
      totalPaginas: 18,
      secao: 'passo 7',
      enviadoPor: { nome: 'Beatriz Lemos' },
    });

    const proposta = await propor(rafael, {
      trechoIds: consulta.citacoes.map((c) => c.trechoId),
      consultaOrigemId: consulta.id,
    });
    expect(proposta).toMatchObject({
      status: 'AguardandoAprovacao',
      equipeNome: 'Compras',
      propostaPor: { nome: 'Rafael Nunes' },
      avaliadaPor: null,
    });
    expect(proposta.fontes).toHaveLength(consulta.citacoes.length);

    const aprovada = await beatriz.post<Decisao>(`${COMPRAS}/decisoes/${proposta.id}/aprovar`, {
      comentario: 'Pode seguir.',
    });
    expect(aprovada).toMatchObject({
      status: 'Aprovada',
      avaliadaPor: { nome: 'Beatriz Lemos' },
      comentarioAvaliacao: 'Pode seguir.',
    });

    const acao = await beatriz.post<Acao>(`${COMPRAS}/acoes`, {
      titulo: 'Atualizar o cartaz do balcão',
      descricao: '',
      responsavelId: PESSOA.rafael,
      prazo: dia(3),
      decisaoId: proposta.id,
    });
    expect(acao).toMatchObject({
      equipeNome: 'Compras',
      responsavel: { nome: 'Rafael Nunes' },
      criadaPor: { nome: 'Beatriz Lemos' },
      decisao: { id: proposta.id, titulo: 'Título' },
    });

    const minhas = await rafael.get<Acao[]>('/acoes/minhas');
    expect(minhas.map((a) => a.id)).toContain(acao.id);

    const concluida = await rafael.patch<Acao>(`${COMPRAS}/acoes/${acao.id}/status`, {
      status: 'Concluida',
    });
    expect(concluida.concluidaEm).not.toBeNull();

    const relatorio = await beatriz.post<Relatorio>(`${COMPRAS}/relatorios`, {
      periodoInicio: dia(-1),
      periodoFim: dia(),
    });
    expect(relatorio.conteudoMarkdown).toContain('atualizar o cartaz do balcão');
    expect(relatorio.fontes.length).toBeGreaterThan(0);
  });

  it('diz que não encontrou quando faltam evidências', async () => {
    const consulta = await rafael.post<Consulta>(`${COMPRAS}/consultas`, {
      pergunta: 'Qual é a política de férias?',
    });
    expect(consulta).toMatchObject({ encontrouEvidencia: false, citacoes: [] });
  });

  it('o proponente não avalia a própria decisão, mesmo sendo Diretor', async () => {
    const marina = await entrarComo('marina');
    const base = `/equipes/${EQUIPE.juridico}/decisoes/${DECISAO.revisarMinuta}` as const;
    expect((await problemaDe(marina.post(`${base}/aprovar`))).codigo).toBe('proponente_nao_avalia');
    expect(await statusDe(marina.post(`${base}/rejeitar`, { comentario: 'x' }))).toBe(403);
  });

  it('Colaborador e Admin não aprovam; o Admin também não propõe', async () => {
    const helena = await entrarComo('helena');
    const marina = await entrarComo('marina');
    const aprovar = `${COMPRAS}/decisoes/${DECISAO.aditivosAoJuridico}/aprovar` as const;
    expect(await statusDe(helena.post(aprovar))).toBe(403);
    // Dirige o Jurídico, mas em Compras é colaboradora.
    expect(await statusDe(marina.post(aprovar))).toBe(403);
    expect(await statusDe(propor(helena))).toBe(403);
  });

  it('exige comentário para rejeitar e avalia uma vez só', async () => {
    const base = `${COMPRAS}/decisoes/${DECISAO.aditivosAoJuridico}` as const;
    expect(await statusDe(beatriz.post(`${base}/rejeitar`, { comentario: ' ' }))).toBe(400);
    await beatriz.post(`${base}/rejeitar`, { comentario: 'Agora não.' });
    expect(await statusDe(beatriz.post(`${base}/aprovar`))).toBe(409);
  });

  it('só gera ação de decisão aprovada, com prazo futuro e alguém da equipe', async () => {
    const criar = (dados: object) =>
      problemaDe(
        beatriz.post(`${COMPRAS}/acoes`, {
          titulo: 'Ação',
          descricao: '',
          responsavelId: PESSOA.rafael,
          prazo: dia(1),
          ...dados,
        }),
      ).then((p) => [p.status, Object.keys(p.errors ?? {})]);

    expect(await criar({ decisaoId: DECISAO.aditivosAoJuridico })).toEqual([400, ['decisaoId']]);
    expect(await criar({ prazo: dia(-1) })).toEqual([400, ['prazo']]);
    expect(await criar({ responsavelId: PESSOA.camila })).toEqual([400, ['responsavelId']]);
  });

  it('o Colaborador só mexe nas próprias ações e não cria', async () => {
    const mudar = (id: string) =>
      rafael.patch<Acao>(`${COMPRAS}/acoes/${id}/status`, { status: 'EmAndamento' });
    expect((await mudar(ACAO.enviarAditivo)).status).toBe('EmAndamento');
    expect(await statusDe(mudar(ACAO.compararFretes))).toBe(403);
    expect(await statusDe(rafael.post(`${COMPRAS}/acoes`, {}))).toBe(403);
  });

  it('o histórico do Colaborador traz só as perguntas dele', async () => {
    const nomes = async (quem: ClienteDeTeste) => [
      ...new Set((await quem.get<Consulta[]>(`${COMPRAS}/consultas`)).map((c) => c.usuario.nome)),
    ];
    const marina = await entrarComo('marina');
    await marina.post(`${COMPRAS}/consultas`, { pergunta: 'Quem aprova um aditivo?' });
    expect(await nomes(rafael)).toEqual(['Rafael Nunes']);
    expect((await nomes(beatriz)).sort()).toEqual(['Marina Couto', 'Rafael Nunes']);
  });

  it('o painel conta o que está nas listas', async () => {
    const marina = await entrarComo('marina');
    const painel = await marina.get<PainelEquipe>(`/equipes/${EQUIPE.juridico}/painel`);
    expect(painel.totais).toEqual({
      decisoesPendentes: 3,
      acoesAtrasadas: 2,
      acoesEmAndamento: 4,
      documentosComErro: 1,
    });
    expect(await statusDe(rafael.get(`${COMPRAS}/painel`))).toBe(403);
  });

  it('entrega cópias, para uma tela não alterar o banco sem querer', async () => {
    const [primeira] = await rafael.get<Decisao[]>(`${COMPRAS}/decisoes`);
    const titulo = primeira?.titulo;
    if (primeira) primeira.titulo = 'Alterado na tela';
    const [denovo] = await rafael.get<Decisao[]>(`${COMPRAS}/decisoes`);
    expect(denovo?.titulo).toBe(titulo);
  });
});
