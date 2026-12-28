import type {
  EmpresaDaPlataforma,
  EquipeDetalhe,
  RespostaLogin,
  UsuarioAtual,
  UsuarioDaEmpresa,
} from '@core/models';
import { DOC, EQUIPE, ORG, PESSOA } from '../banco/sementes/ids';
import { ROTAS } from '../dominios';
import {
  anonimo,
  ClienteDeTeste,
  configurarMock,
  entrarComEmail,
  entrarComo,
  problemaDe,
  statusDe,
} from './api-de-teste';

describe('mock: acesso e pessoas', () => {
  beforeEach(configurarMock);

  describe('login', () => {
    it('recusa senha errada, empresa suspensa e conta desativada', async () => {
      const codigo = async (quem: keyof typeof PESSOA, senha?: string) =>
        (await problemaDe(entrarComo(quem, senha))).codigo;

      expect(await codigo('beatriz', 'errada')).toBe('credenciais_invalidas');
      expect(await codigo('patricia')).toBe('empresa_suspensa');
      expect(await codigo('eduardo')).toBe('usuario_inativo');
    });

    it('devolve o papel de cada equipe em /me', async () => {
      const marina = await entrarComo('marina');
      const { equipes } = await marina.get<UsuarioAtual>('/me');
      expect(equipes.map((e) => [e.nome, e.papel])).toEqual([
        ['Jurídico', 'Diretor'],
        ['Compras', 'Colaborador'],
        ['Engenharia de Projetos', 'Colaborador'],
      ]);
      expect(equipes.map((e) => e.totalMembros)).toEqual([8, 11, 23]);
    });

    it('cadastra a empresa e entrega uma sessão de Admin', async () => {
      const dados = {
        empresa: { nome: 'Nova', cnpj: '12.ABC.345/01DE-35' },
        admin: { nome: 'Ana', email: 'ana@nova.example', senha: 'segredo123' },
      };
      const { token } = await anonimo().post<RespostaLogin>('/empresas/cadastro', dados);
      const eu = await new ClienteDeTeste(token).get<UsuarioAtual>('/me');
      expect([eu.papelSistema, eu.organizacaoNome]).toEqual(['Admin', 'Nova']);
      expect(await statusDe(anonimo().post('/empresas/cadastro', dados))).toBe(409);
    });
  });

  describe('SuperAdmin', () => {
    it('não alcança nenhuma rota de empresa', async () => {
      const carlos = await entrarComo('carlos');
      const deEmpresa = ROTAS.filter((r) => r.acesso === 'empresa');
      expect(deEmpresa.length).toBeGreaterThan(25);
      for (const { metodo, caminho } of deEmpresa) {
        const url = caminho
          .replace(':equipeId', EQUIPE.compras)
          .replace(':usuarioId', PESSOA.rafael)
          .replace(':id', DOC.comprasPolitica) as `/${string}`;
        const chamada = {
          GET: () => carlos.get(url),
          POST: () => carlos.post(url),
          PUT: () => carlos.put(url, {}),
          PATCH: () => carlos.patch(url, {}),
          DELETE: () => carlos.delete(url),
        }[metodo];
        expect(await statusDe(chamada()), `${metodo} ${caminho}`).toBe(403);
      }
    });

    it('recebe das empresas só cadastro e contadores', async () => {
      const carlos = await entrarComo('carlos');
      const [empresa] = await carlos.get<EmpresaDaPlataforma[]>(
        '/plataforma/empresas?busca=aurora',
      );
      expect(Object.keys(empresa ?? {}).sort()).toEqual([
        'cnpj',
        'consultasNoMes',
        'criadoEm',
        'id',
        'nome',
        'status',
        'totalDocumentos',
        'totalUsuarios',
      ]);
    });

    it('ao suspender a empresa, derruba quem já estava dentro', async () => {
      const carlos = await entrarComo('carlos');
      const beatriz = await entrarComo('beatriz');
      await carlos.patch(`/plataforma/empresas/${ORG.aurora}/status`, { status: 'Suspensa' });
      expect(await statusDe(beatriz.get('/me'))).toBe(401);
    });

    it('é o único que entra na plataforma', async () => {
      const helena = await entrarComo('helena');
      expect(await statusDe(helena.get('/plataforma/empresas'))).toBe(403);
      expect(await statusDe(anonimo().get('/plataforma/empresas'))).toBe(401);
    });
  });

  it('esconde de uma empresa a equipe da outra', async () => {
    const helena = await entrarComo('helena');
    expect(await statusDe(helena.get(`/equipes/${EQUIPE.jardins}/documentos`))).toBe(404);
  });

  it('o Admin redefine a senha dos outros, mas não a própria', async () => {
    const helena = await entrarComo('helena');
    const novaSenha = 'outra12345';
    await helena.patch(`/usuarios/${PESSOA.rafael}/senha`, { novaSenha });
    await entrarComo('rafael', novaSenha);
    expect(await statusDe(helena.patch(`/usuarios/${PESSOA.helena}/senha`, { novaSenha }))).toBe(
      409,
    );
  });

  describe('cadastro de membro', () => {
    const novo = (dados = {}) => ({
      nome: 'Joana Freitas',
      email: 'joana.freitas@aurora.com.br',
      equipeId: EQUIPE.compras,
      papel: 'Colaborador',
      senha: 'inicial123',
      ...dados,
    });

    it('a pessoa entra na hora com a senha inicial', async () => {
      const beatriz = await entrarComo('beatriz');
      await beatriz.post('/usuarios', novo());
      const joana = await entrarComEmail('joana.freitas@aurora.com.br', 'inicial123');
      const { equipes } = await joana.get<UsuarioAtual>('/me');
      expect(equipes).toEqual([
        { equipeId: EQUIPE.compras, nome: 'Compras', papel: 'Colaborador', totalMembros: 12 },
      ]);
    });

    it('limita o Diretor às equipes dele e barra o Colaborador', async () => {
      const beatriz = await entrarComo('beatriz');
      const rafael = await entrarComo('rafael');
      const emQualidade = novo({ equipeId: EQUIPE.juridico });
      expect(await statusDe(beatriz.post('/usuarios', emQualidade))).toBe(403);
      expect(await statusDe(rafael.post('/usuarios', novo()))).toBe(403);
    });

    it('aponta os campos errados e o e-mail repetido', async () => {
      const helena = await entrarComo('helena');
      const problema = await problemaDe(helena.post('/usuarios', novo({ nome: '', senha: '1' })));
      expect(problema.status).toBe(400);
      expect(Object.keys(problema.errors ?? {})).toEqual(['nome', 'senha']);
      const repetido = novo({ email: 'RAFAEL.NUNES@aurora.com.br' });
      expect(await statusDe(helena.post('/usuarios', repetido))).toBe(409);
    });
  });

  describe('redefinição de senha', () => {
    const novaSenha = 'trocada123';

    it('vale na hora e invalida a antiga', async () => {
      const beatriz = await entrarComo('beatriz');
      await beatriz.patch(`/usuarios/${PESSOA.rafael}/senha`, { novaSenha });
      expect(await statusDe(entrarComo('rafael'))).toBe(401);
      await expect(entrarComo('rafael', novaSenha)).resolves.toBeTruthy();
    });

    it('o Diretor só alcança colaboradores das equipes que dirige', async () => {
      const beatriz = await entrarComo('beatriz');
      const marina = await entrarComo('marina');
      const trocar = (quem: ClienteDeTeste, alvo: string) =>
        statusDe(quem.patch(`/usuarios/${alvo}/senha`, { novaSenha }));

      expect(await trocar(beatriz, PESSOA.camila)).toBe(403);
      expect(await trocar(beatriz, PESSOA.helena)).toBe(403);
      // Marina é só colaboradora em Compras, onde estão Beatriz e Rafael.
      expect(await trocar(marina, PESSOA.beatriz)).toBe(403);
      expect(await trocar(marina, PESSOA.rafael)).toBe(403);
    });

    it('quem dirige alguma equipe só tem a senha trocada pelo Admin', async () => {
      const beatriz = await entrarComo('beatriz');
      const helena = await entrarComo('helena');
      // Marina colabora em Compras, que a Beatriz dirige, mas é Diretora do Jurídico.
      const senhaDaMarina = `/usuarios/${PESSOA.marina}/senha` as const;
      expect(await statusDe(beatriz.patch(senhaDaMarina, { novaSenha }))).toBe(403);
      await expect(entrarComo('marina')).resolves.toBeTruthy();
      await helena.patch(senhaDaMarina, { novaSenha });
      await expect(entrarComo('marina', novaSenha)).resolves.toBeTruthy();
    });

    it('o Admin alcança a empresa toda, mas não outra empresa', async () => {
      const helena = await entrarComo('helena');
      await helena.patch(`/usuarios/${PESSOA.beatriz}/senha`, { novaSenha });
      await expect(entrarComo('beatriz', novaSenha)).resolves.toBeTruthy();
      const deFora = helena.patch(`/usuarios/${PESSOA.nelson}/senha`, { novaSenha });
      expect(await statusDe(deFora)).toBe(404);
    });
  });

  describe('equipes', () => {
    it('quem cria como Diretor vira Diretor dela', async () => {
      const beatriz = await entrarComo('beatriz');
      const equipe = await beatriz.post<EquipeDetalhe>('/equipes', {
        nome: 'Frota',
        descricao: '',
        membros: [{ usuarioId: PESSOA.vitor, papel: 'Colaborador' }],
      });
      expect(equipe.membros.map((m) => [m.nome, m.papel])).toEqual([
        ['Beatriz Lemos', 'Diretor'],
        ['Vitor Sampaio', 'Colaborador'],
      ]);
      const { equipes } = await beatriz.get<UsuarioAtual>('/me');
      expect(equipes.map((e) => e.nome)).toContain('Frota');
    });

    it('o Admin cria sem virar membro; o Colaborador não cria', async () => {
      const helena = await entrarComo('helena');
      const rafael = await entrarComo('rafael');
      const dados = { nome: 'Frota', descricao: '', membros: [] };
      expect(await statusDe(rafael.post('/equipes', dados))).toBe(403);
      expect((await helena.post<EquipeDetalhe>('/equipes', dados)).membros).toEqual([]);
      expect(await statusDe(helena.post('/equipes', dados))).toBe(409);
    });

    it('encerra o vínculo, tira o acesso e permite voltar', async () => {
      const beatriz = await entrarComo('beatriz');
      const rafael = await entrarComo('rafael');
      const membros = `/equipes/${EQUIPE.compras}/membros` as const;
      const decisoes = `/equipes/${EQUIPE.compras}/decisoes` as const;

      await beatriz.delete(`${membros}/${PESSOA.rafael}`);
      expect(await statusDe(rafael.get(decisoes))).toBe(403);
      const vinculo = { usuarioId: PESSOA.rafael, papel: 'Colaborador' };
      await beatriz.post(membros, vinculo);
      await expect(rafael.get(decisoes)).resolves.toBeTruthy();
      expect(await statusDe(beatriz.post(membros, vinculo))).toBe(409);
    });
  });

  it('não deixa a equipe sem diretor', async () => {
    const helena = await entrarComo('helena');
    const vinculo = `/equipes/${EQUIPE.compras}/membros/${PESSOA.beatriz}` as const;
    expect(await statusDe(helena.delete(vinculo))).toBe(409);
  });

  it('diz de quem o Diretor pode redefinir a senha', async () => {
    const daEquipe = async (quem: 'beatriz' | 'helena') => {
      const cliente = await entrarComo(quem);
      const { membros } = await cliente.get<EquipeDetalhe>(`/equipes/${EQUIPE.compras}`);
      return (id: string) => membros.find((m) => m.usuarioId === id)?.podeRedefinirSenha;
    };
    const paraBeatriz = await daEquipe('beatriz');
    expect(paraBeatriz(PESSOA.rafael)).toBe(true);
    // Colaboradora aqui, mas dirige o Jurídico.
    expect(paraBeatriz(PESSOA.marina)).toBe(false);
    expect(paraBeatriz(PESSOA.beatriz)).toBe(false);
    expect((await daEquipe('helena'))(PESSOA.marina)).toBe(true);
  });

  it('desativar alguém corta o acesso; o Admin não desativa a si mesmo', async () => {
    const helena = await entrarComo('helena');
    const rafael = await entrarComo('rafael');
    const desligar = (id: string) =>
      helena.patch<UsuarioDaEmpresa>(`/usuarios/${id}/status`, { ativo: false });
    expect((await desligar(PESSOA.rafael)).ativo).toBe(false);
    expect(await statusDe(rafael.get('/me'))).toBe(401);
    expect(await statusDe(desligar(PESSOA.helena))).toBe(409);
  });
});
