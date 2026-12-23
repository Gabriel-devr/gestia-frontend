import { DOCUMENT, inject, Injectable } from '@angular/core';
import type { Id, TrechoFonte } from '@core/models';
import { NotificacaoService } from '@core/notificacoes/notificacao.service';
import { ArquivoDocumentoService } from './arquivo-documento.service';

/** Abre o arquivo de uma fonte em outra aba, já na página citada. */
@Injectable({ providedIn: 'root' })
export class AbrirDocumentoService {
  private readonly arquivos = inject(ArquivoDocumentoService);
  private readonly notificacao = inject(NotificacaoService);
  private readonly janela = inject(DOCUMENT).defaultView;

  abrir(equipeId: Id, fonte: Pick<TrechoFonte, 'documentoId' | 'documentoTitulo' | 'pagina'>) {
    this.arquivos.obterLink(equipeId, fonte.documentoId).subscribe({
      next: ({ url }) => {
        // `#page` é o que os leitores de PDF dos navegadores entendem.
        const destino = `${url}#page=${fonte.pagina}`;
        if (this.abrirAba(destino)) return;
        // Se o link demorou, o navegador bloqueia a aba. Um clique novo resolve.
        this.notificacao.info('O navegador bloqueou a nova aba', {
          detalhe: `${fonte.documentoTitulo} está pronto para abrir.`,
          acao: { rotulo: 'Abrir documento', executar: () => this.abrirAba(destino) },
        });
      },
      // O interceptor já mostrou o toast do erro.
      error: () => undefined,
    });
  }

  private abrirAba(url: string): boolean {
    const aba = this.janela?.open(url, '_blank');
    if (!aba) return false;
    aba.opener = null;
    return true;
  }
}
