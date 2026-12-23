import { TestBed } from '@angular/core/testing';
import { HttpEventType, HttpClient } from '@angular/common/http';
import { api } from '@core/http/api';
import { type Consulta, type Documento, MIME_PDF } from '@core/models';
import { lastValueFrom, toArray } from 'rxjs';
import { DOC, EQUIPE } from '../banco/sementes/ids';
import { type ClienteDeTeste, configurarMock, entrarComo, statusDe } from './api-de-teste';

const DOCUMENTOS = `/equipes/${EQUIPE.compras}/documentos` as const;

function formulario(nome = 'plano.pdf', tipoMime = MIME_PDF, titulo = 'Plano de contingência') {
  const dados = new FormData();
  dados.set('arquivo', new File(['conteúdo'], nome, { type: tipoMime }));
  dados.set('titulo', titulo);
  dados.set('tipo', 'Outro');
  return dados;
}

describe('mock: documentos', () => {
  let beatriz: ClienteDeTeste;

  beforeEach(async () => {
    configurarMock();
    beatriz = await entrarComo('beatriz');
  });

  afterEach(() => vi.restoreAllMocks());

  const buscar = async (id: string) =>
    (await beatriz.get<Documento[]>(DOCUMENTOS)).find((d) => d.id === id);

  it('passa de Pendente a Processando e a Indexado, e então responde perguntas', async () => {
    const { id, statusIndexacao } = await beatriz.post<Documento>(DOCUMENTOS, formulario());
    expect(statusIndexacao).toBe('Pendente');

    const inicio = Date.now();
    const relogio = vi.spyOn(Date, 'now');
    relogio.mockReturnValue(inicio + 6_000);
    expect((await buscar(id))?.statusIndexacao).toBe('Processando');

    const perguntar = () =>
      beatriz.post<Consulta>(`/equipes/${EQUIPE.compras}/consultas`, {
        pergunta: 'O que diz o plano de contingência?',
      });
    expect((await perguntar()).encontrouEvidencia).toBe(false);

    relogio.mockReturnValue(inicio + 20_000);
    expect((await buscar(id))?.statusIndexacao).toBe('Indexado');
    expect((await perguntar()).citacoes[0]?.documentoId).toBe(id);
  });

  it('falha a indexação de arquivos com "erro" no nome', async () => {
    const { id } = await beatriz.post<Documento>(DOCUMENTOS, formulario('com-erro.pdf'));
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
          headers: { Authorization: `Bearer ${beatriz.token}` },
        })
        .pipe(toArray()),
    );
    const envio = eventos.filter((e) => e.type === HttpEventType.UploadProgress);
    expect(envio.at(-1)?.loaded).toBe(envio.at(-1)?.total);
    expect(eventos.at(-1)).toMatchObject({ type: HttpEventType.Response, status: 202 });
  });

  it('recusa tipo errado e arquivo repetido', async () => {
    expect(await statusDe(beatriz.post(DOCUMENTOS, formulario('foto.png', 'image/png')))).toBe(400);
    await beatriz.post(DOCUMENTOS, formulario());
    expect(await statusDe(beatriz.post(DOCUMENTOS, formulario()))).toBe(409);
  });

  it('a nova versão substitui a anterior, que não volta a valer', async () => {
    const nova = await beatriz.post<Documento>(
      `${DOCUMENTOS}/${DOC.comprasContratos}/substituir`,
      formulario(),
    );
    expect(nova.substituiDocumentoId).toBe(DOC.comprasContratos);
    expect((await buscar(DOC.comprasContratos))?.status).toBe('Substituido');
    const reativar = beatriz.patch(`${DOCUMENTOS}/${DOC.comprasContratos}/status`, {
      status: 'Vigente',
    });
    expect(await statusDe(reativar)).toBe(409);
  });

  it('documento revogado sai das respostas do assistente', async () => {
    const perguntar = () =>
      beatriz.post<Consulta>(`/equipes/${EQUIPE.compras}/consultas`, {
        pergunta: 'Quantas cotações uma compra acima de R$ 10 mil exige?',
      });
    expect((await perguntar()).citacoes[0]?.documentoId).toBe(DOC.comprasPolitica);
    await beatriz.patch(`${DOCUMENTOS}/${DOC.comprasPolitica}/status`, { status: 'Revogado' });
    expect((await perguntar()).citacoes.map((c) => c.documentoId)).not.toContain(
      DOC.comprasPolitica,
    );
  });

  it('só Diretor da equipe e Admin enviam; membros apenas leem', async () => {
    const rafael = await entrarComo('rafael');
    const helena = await entrarComo('helena');
    const camila = await entrarComo('camila');
    expect(await statusDe(rafael.post(DOCUMENTOS, formulario()))).toBe(403);
    await expect(rafael.get(DOCUMENTOS)).resolves.toBeTruthy();
    await expect(helena.post(DOCUMENTOS, formulario())).resolves.toBeTruthy();
    expect(await statusDe(camila.get(DOCUMENTOS))).toBe(403);
  });
});
