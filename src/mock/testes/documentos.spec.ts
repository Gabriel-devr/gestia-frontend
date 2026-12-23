import { TestBed } from '@angular/core/testing';
import { HttpEventType, HttpClient } from '@angular/common/http';
import { api } from '@core/http/api';
import { type Consulta, type Documento, MIME_PDF } from '@core/models';
import { lastValueFrom, toArray } from 'rxjs';
import { DOC, EQUIPE } from '../banco/sementes/ids';
import { type ClienteDeTeste, configurarMock, entrarComo, statusDe } from './api-de-teste';

const DOCUMENTOS = `/equipes/${EQUIPE.operacoes}/documentos` as const;

function formulario(nome = 'plano.pdf', tipoMime = MIME_PDF, titulo = 'Plano de contingência') {
  const dados = new FormData();
  dados.set('arquivo', new File(['conteúdo'], nome, { type: tipoMime }));
  dados.set('titulo', titulo);
  dados.set('tipo', 'Outro');
  return dados;
}

describe('mock: documentos', () => {
  let renata: ClienteDeTeste;

  beforeEach(async () => {
    configurarMock();
    renata = await entrarComo('renata@cedro.example');
  });

  afterEach(() => vi.restoreAllMocks());

  const buscar = async (id: string) =>
    (await renata.get<Documento[]>(DOCUMENTOS)).find((d) => d.id === id);

  it('passa de Pendente a Processando e a Indexado, e então responde perguntas', async () => {
    const { id, statusIndexacao } = await renata.post<Documento>(DOCUMENTOS, formulario());
    expect(statusIndexacao).toBe('Pendente');

    const inicio = Date.now();
    const relogio = vi.spyOn(Date, 'now');
    relogio.mockReturnValue(inicio + 6_000);
    expect((await buscar(id))?.statusIndexacao).toBe('Processando');

    const perguntar = () =>
      renata.post<Consulta>(`/equipes/${EQUIPE.operacoes}/consultas`, {
        pergunta: 'O que diz o plano de contingência?',
      });
    expect((await perguntar()).encontrouEvidencia).toBe(false);

    relogio.mockReturnValue(inicio + 20_000);
    expect((await buscar(id))?.statusIndexacao).toBe('Indexado');
    expect((await perguntar()).citacoes[0]?.documentoId).toBe(id);
  });

  it('falha a indexação de arquivos com "erro" no nome', async () => {
    const { id } = await renata.post<Documento>(DOCUMENTOS, formulario('com-erro.pdf'));
    vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 20_000);
    const documento = await buscar(id);
    expect(documento?.statusIndexacao).toBe('Erro');
    expect(documento?.erroIndexacao).toBeTruthy();
  });

  it('informa o progresso do envio', async () => {
    const eventos = await lastValueFrom(
      TestBed.inject(HttpClient)
        .post(api(DOCUMENTOS), formulario(), {
          observe: 'events',
          reportProgress: true,
          headers: { Authorization: `Bearer ${renata.token}` },
        })
        .pipe(toArray()),
    );
    const envio = eventos.filter((e) => e.type === HttpEventType.UploadProgress);
    expect(envio.at(-1)?.loaded).toBe(envio.at(-1)?.total);
    expect(eventos.at(-1)).toMatchObject({ type: HttpEventType.Response, status: 202 });
  });

  it('recusa tipo errado e arquivo repetido', async () => {
    expect(await statusDe(renata.post(DOCUMENTOS, formulario('foto.png', 'image/png')))).toBe(400);
    await renata.post(DOCUMENTOS, formulario());
    expect(await statusDe(renata.post(DOCUMENTOS, formulario()))).toBe(409);
  });

  it('a nova versão substitui a anterior, que não volta a valer', async () => {
    const nova = await renata.post<Documento>(
      `${DOCUMENTOS}/${DOC.rotas}/substituir`,
      formulario(),
    );
    expect(nova.substituiDocumentoId).toBe(DOC.rotas);
    expect((await buscar(DOC.rotas))?.status).toBe('Substituido');
    const reativar = renata.patch(`${DOCUMENTOS}/${DOC.rotas}/status`, { status: 'Vigente' });
    expect(await statusDe(reativar)).toBe(409);
  });

  it('documento revogado sai das respostas do assistente', async () => {
    const perguntar = () =>
      renata.post<Consulta>(`/equipes/${EQUIPE.operacoes}/consultas`, {
        pergunta: 'Qual é o peso máximo por doca no carregamento?',
      });
    expect((await perguntar()).citacoes[0]?.documentoId).toBe(DOC.carregamento);
    await renata.patch(`${DOCUMENTOS}/${DOC.carregamento}/status`, { status: 'Revogado' });
    expect((await perguntar()).citacoes.map((c) => c.documentoId)).not.toContain(DOC.carregamento);
  });

  it('só Diretor da equipe e Admin enviam; membros apenas leem', async () => {
    const diego = await entrarComo('diego@cedro.example');
    const marcos = await entrarComo('marcos@cedro.example');
    const paulo = await entrarComo('paulo@cedro.example');
    expect(await statusDe(diego.post(DOCUMENTOS, formulario()))).toBe(403);
    await expect(diego.get(DOCUMENTOS)).resolves.toBeTruthy();
    await expect(marcos.post(DOCUMENTOS, formulario())).resolves.toBeTruthy();
    expect(await statusDe(paulo.get(DOCUMENTOS))).toBe(403);
  });
});
