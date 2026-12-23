import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MIME_DOCX, MIME_PDF, TAMANHO_MAXIMO_ARQUIVO } from '@core/models';
import { NEVER, Subject, throwError } from 'rxjs';
import { type AndamentoEnvio, DocumentosService } from '../data-access/documentos.service';
import { comTipo, recusar } from './arquivo';
import { EnviarDocumento } from './enviar-documento';

const pdf = (nome = 'politica.pdf', type = MIME_PDF) => new File(['texto'], nome, { type });

describe('arquivo a enviar', () => {
  it('aceita PDF e DOCX de até 20 MB e explica a recusa dos outros', () => {
    expect(recusar(pdf())).toBeNull();
    expect(recusar(pdf('ata.docx', MIME_DOCX))).toBeNull();
    expect(recusar(pdf('foto.png', 'image/png'))).toContain('PDF ou DOCX');
    const grande = pdf();
    Object.defineProperty(grande, 'size', { value: TAMANHO_MAXIMO_ARQUIVO + 1 });
    expect(recusar(grande)).toBe(
      'O arquivo tem 20,1 MB e o limite é 20 MB. Divida ou comprima o PDF.',
    );
  });

  it('deduz o tipo pela extensão quando o sistema não o informa', () => {
    expect(comTipo(pdf('Ata.DOCX', '')).type).toBe(MIME_DOCX);
    expect(comTipo(pdf('sem-extensao', '')).type).toBe('');
  });
});

describe('EnviarDocumento', () => {
  const service = { enviar: vi.fn(), substituir: vi.fn() };
  const ref = {
    close: vi.fn(),
    disableClose: false,
    backdropClick: () => NEVER,
    keydownEvents: () => NEVER,
    addPanelClass: vi.fn(),
  };

  beforeEach(() => vi.resetAllMocks());

  async function abrir(dados = {}) {
    TestBed.configureTestingModule({
      providers: [
        { provide: DocumentosService, useValue: service },
        { provide: MatDialogRef, useValue: ref },
        { provide: MAT_DIALOG_DATA, useValue: { equipeId: 'e1', ...dados } },
      ],
    });
    const fixture = TestBed.createComponent(EnviarDocumento);
    await fixture.whenStable();
    const raiz = fixture.nativeElement as HTMLElement;
    const escolher = async (arquivo: File) => {
      const seletor = raiz.querySelector<HTMLInputElement>('input[type=file]')!;
      Object.defineProperty(seletor, 'files', { value: [arquivo], configurable: true });
      seletor.dispatchEvent(new Event('change'));
      await fixture.whenStable();
    };
    const enviar = async () => {
      raiz.querySelector('form')!.dispatchEvent(new Event('submit'));
      await fixture.whenStable();
    };
    const botoes = () => [...raiz.querySelectorAll('button')].map((b) => b.textContent.trim());
    return { fixture, raiz, escolher, enviar, botoes };
  }

  const manual = { substituir: { id: 'd1', titulo: 'Manual', tipo: 'Manual' } };

  it('não envia sem título e tipo', async () => {
    const { raiz, escolher, enviar } = await abrir();
    expect(raiz.querySelector<HTMLButtonElement>('.enviar')!.disabled).toBe(true);
    await escolher(pdf());
    await enviar();
    expect(service.enviar).not.toHaveBeenCalled();
    expect(raiz.textContent).toContain('Escolha o tipo do documento.');
  });

  it('mostra o progresso e fecha com a nova versão', async () => {
    const envio = new Subject<AndamentoEnvio>();
    service.substituir.mockReturnValue(envio);
    const { fixture, raiz, escolher, enviar } = await abrir(manual);
    await escolher(pdf());
    await enviar();
    expect(service.substituir).toHaveBeenCalledWith('e1', 'd1', expect.anything());
    envio.next({ situacao: 'enviando', percentual: 40 });
    await fixture.whenStable();
    expect(raiz.querySelector('[role=progressbar]')!.getAttribute('aria-valuenow')).toBe('40');
    const documento = { id: 'd2' };
    envio.next({ situacao: 'concluido', documento } as AndamentoEnvio);
    expect(ref.close).toHaveBeenCalledWith(documento);
  });

  it('cancelar interrompe o envio e mantém o arquivo', async () => {
    const envio = new Subject<AndamentoEnvio>();
    service.substituir.mockReturnValue(envio);
    const { fixture, raiz, escolher, enviar } = await abrir(manual);
    await escolher(pdf());
    await enviar();
    const cancelar = [...raiz.querySelectorAll<HTMLElement>('app-dialogo button')].find(
      (botao) => botao.textContent.trim() === 'Cancelar envio',
    );
    cancelar!.click();
    await fixture.whenStable();
    expect(envio.observed).toBe(false);
    expect(ref.close).not.toHaveBeenCalled();
    expect(raiz.textContent).toContain('politica.pdf');
  });

  it('um arquivo repetido aparece como erro do arquivo', async () => {
    const detail = 'Este arquivo já está no acervo.';
    service.substituir.mockReturnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            status: 409,
            error: { title: 'Conflito', detail, codigo: 'documento_duplicado' },
          }),
      ),
    );
    const { raiz, escolher, enviar, botoes } = await abrir(manual);
    await escolher(pdf());
    await enviar();
    expect(raiz.querySelector('.motivo')!.textContent).toBe(detail);
    expect(botoes()).toContain('Escolher outro arquivo');
  });
});
