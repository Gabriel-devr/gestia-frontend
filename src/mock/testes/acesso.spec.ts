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
  entrarComo,
  problemaDe,
  statusDe,
} from './api-de-teste';

describe('mock: acesso e pessoas', () => {
  beforeEach(configurarMock);

  describe('login', () => {
    it('recusa senha errada, empresa suspensa e conta desativada', async () => {
      const codigo = async (email: string, senha?: string) =>
        (await problemaDe(entrarComo(email, senha))).codigo;

      expect(await codigo('renata@cedro.example', 'errada')).toBe('credenciais_invalidas');
      expect(await codigo('otavio@valeverde.example')).toBe('empresa_suspensa');
      expect(await codigo('sonia@cedro.example')).toBe('usuario_inativo');
    });

    it('devolve o papel de cada equipe em /me', async () => {
      const camila = await entrarComo('camila@cedro.example');
      const { equipes } = await camila.get<UsuarioAtual>('/me');
      expect(equipes.map((e) => [e.nome, e.papel])).toEqual([
        ['Operações', 'Colaborador'],
        ['Qualidade', 'Diretor'],
      ]);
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
      const helena = await entrarComo('helena@gestia.example');
      const deEmpresa = ROTAS.filter((r) => r.acesso === 'empresa');
      expect(deEmpresa.length).toBeGreaterThan(25);
      for (const { metodo, caminho } of deEmpresa) {
        const url = caminho
          .replace(':equipeId', EQUIPE.operacoes)
          .replace(':usuarioId', PESSOA.diego)
          .replace(':id', DOC.rotas) as `/${string}`;
        const chamada = {
          GET: () => helena.get(url),
          POST: () => helena.post(url),
          PUT: () => helena.put(url, {}),
          PATCH: () => helena.patch(url, {}),
          DELETE: () => helena.delete(url),
        }[metodo];
        expect(await statusDe(chamada()), `${metodo} ${caminho}`).toBe(403);
      }
    });

    it('recebe das empresas só cadastro e contadores', async () => {
      const helena = await entrarComo('helena@gestia.example');
      const [empresa] = await helena.get<EmpresaDaPlataforma[]>('/plataforma/empresas?busca=cedro');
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
      const helena = await entrarComo('helena@gestia.example');
      const renata = await entrarComo('renata@cedro.example');
      await helena.patch(`/plataforma/empresas/${ORG.cedro}/status`, { status: 'Suspensa' });
      expect(await statusDe(renata.get('/me'))).toBe(401);
    });

    it('é o único que entra na plataforma', async () => {
      const marcos = await entrarComo('marcos@cedro.example');
      expect(await statusDe(marcos.get('/plataforma/empresas'))).toBe(403);
      expect(await statusDe(anonimo().get('/plataforma/empresas'))).toBe(401);
    });
  });

  it('esconde de uma empresa a equipe da outra', async () => {
    const marcos = await entrarComo('marcos@cedro.example');
    expect(await statusDe(marcos.get(`/equipes/${EQUIPE.obras}/documentos`))).toBe(404);
  });

  describe('cadastro de membro', () => {
    const novo = (dados = {}) => ({
      nome: 'Joana Freitas',
      email: 'joana@cedro.example',
      equipeId: EQUIPE.operacoes,
      papel: 'Colaborador',
      senha: 'inicial123',
      ...dados,
    });

    it('a pessoa entra na hora com a senha inicial', async () => {
      const renata = await entrarComo('renata@cedro.example');
      await renata.post('/usuarios', novo());
      const joana = await entrarComo('joana@cedro.example', 'inicial123');
      const { equipes } = await joana.get<UsuarioAtual>('/me');
      expect(equipes).toEqual([
        { equipeId: EQUIPE.operacoes, nome: 'Operações', papel: 'Colaborador' },
      ]);
    });

    it('limita o Diretor às equipes dele e barra o Colaborador', async () => {
      const renata = await entrarComo('renata@cedro.example');
      const diego = await entrarComo('diego@cedro.example');
      const emQualidade = novo({ equipeId: EQUIPE.qualidade });
      expect(await statusDe(renata.post('/usuarios', emQualidade))).toBe(403);
      expect(await statusDe(diego.post('/usuarios', novo()))).toBe(403);
    });

    it('aponta os campos errados e o e-mail repetido', async () => {
      const marcos = await entrarComo('marcos@cedro.example');
      const problema = await problemaDe(marcos.post('/usuarios', novo({ nome: '', senha: '1' })));
      expect(problema.status).toBe(400);
      expect(Object.keys(problema.errors ?? {})).toEqual(['nome', 'senha']);
      const repetido = novo({ email: 'DIEGO@cedro.example' });
      expect(await statusDe(marcos.post('/usuarios', repetido))).toBe(409);
    });
  });

  describe('redefinição de senha', () => {
    const novaSenha = 'trocada123';

    it('vale na hora e invalida a antiga', async () => {
      const renata = await entrarComo('renata@cedro.example');
      await renata.patch(`/usuarios/${PESSOA.diego}/senha`, { novaSenha });
      expect(await statusDe(entrarComo('diego@cedro.example'))).toBe(401);
      await expect(entrarComo('diego@cedro.example', novaSenha)).resolves.toBeTruthy();
    });

    it('o Diretor só alcança colaboradores das equipes que dirige', async () => {
      const renata = await entrarComo('renata@cedro.example');
      const camila = await entrarComo('camila@cedro.example');
      const trocar = (quem: ClienteDeTeste, alvo: string) =>
        statusDe(quem.patch(`/usuarios/${alvo}/senha`, { novaSenha }));

      expect(await trocar(renata, PESSOA.paulo)).toBe(403);
      expect(await trocar(renata, PESSOA.marcos)).toBe(403);
      // Camila é só colaboradora em Operações, onde estão Renata e Diego.
      expect(await trocar(camila, PESSOA.renata)).toBe(403);
      expect(await trocar(camila, PESSOA.diego)).toBe(403);
    });

    it('o Admin alcança a empresa toda, mas não outra empresa', async () => {
      const marcos = await entrarComo('marcos@cedro.example');
      await marcos.patch(`/usuarios/${PESSOA.renata}/senha`, { novaSenha });
      await expect(entrarComo('renata@cedro.example', novaSenha)).resolves.toBeTruthy();
      const deFora = marcos.patch(`/usuarios/${PESSOA.beatriz}/senha`, { novaSenha });
      expect(await statusDe(deFora)).toBe(404);
    });
  });

  describe('equipes', () => {
    it('quem cria como Diretor vira Diretor dela', async () => {
      const renata = await entrarComo('renata@cedro.example');
      const equipe = await renata.post<EquipeDetalhe>('/equipes', {
        nome: 'Frota',
        descricao: '',
        membros: [{ usuarioId: PESSOA.lucas, papel: 'Colaborador' }],
      });
      expect(equipe.membros.map((m) => [m.nome, m.papel])).toEqual([
        ['Lucas Azevedo', 'Colaborador'],
        ['Renata Lopes', 'Diretor'],
      ]);
      const { equipes } = await renata.get<UsuarioAtual>('/me');
      expect(equipes.map((e) => e.nome)).toContain('Frota');
    });

    it('o Admin cria sem virar membro; o Colaborador não cria', async () => {
      const marcos = await entrarComo('marcos@cedro.example');
      const diego = await entrarComo('diego@cedro.example');
      const dados = { nome: 'Frota', descricao: '', membros: [] };
      expect(await statusDe(diego.post('/equipes', dados))).toBe(403);
      expect((await marcos.post<EquipeDetalhe>('/equipes', dados)).membros).toEqual([]);
      expect(await statusDe(marcos.post('/equipes', dados))).toBe(409);
    });

    it('encerra o vínculo, tira o acesso e permite voltar', async () => {
      const renata = await entrarComo('renata@cedro.example');
      const diego = await entrarComo('diego@cedro.example');
      const membros = `/equipes/${EQUIPE.operacoes}/membros` as const;
      const decisoes = `/equipes/${EQUIPE.operacoes}/decisoes` as const;

      await renata.delete(`${membros}/${PESSOA.diego}`);
      expect(await statusDe(diego.get(decisoes))).toBe(403);
      const vinculo = { usuarioId: PESSOA.diego, papel: 'Colaborador' };
      await renata.post(membros, vinculo);
      await expect(diego.get(decisoes)).resolves.toBeTruthy();
      expect(await statusDe(renata.post(membros, vinculo))).toBe(409);
    });
  });

  it('desativar alguém corta o acesso; o Admin não desativa a si mesmo', async () => {
    const marcos = await entrarComo('marcos@cedro.example');
    const diego = await entrarComo('diego@cedro.example');
    const desligar = (id: string) =>
      marcos.patch<UsuarioDaEmpresa>(`/usuarios/${id}/status`, { ativo: false });
    expect((await desligar(PESSOA.diego)).ativo).toBe(false);
    expect(await statusDe(diego.get('/me'))).toBe(401);
    expect(await statusDe(desligar(PESSOA.marcos))).toBe(409);
  });
});
