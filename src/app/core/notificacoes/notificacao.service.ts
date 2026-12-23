import { inject, Injectable, Injector } from '@angular/core';
import { AuthService } from '@core/auth/auth.service';
import { CARREGAR_TOAST, type DadosToast, type ExibidorDeToast, type OpcoesToast } from './toast';

/** Ponto único dos toasts. Sucesso e info somem sozinhos; erro fica até a pessoa fechar. */
@Injectable({ providedIn: 'root' })
export class NotificacaoService {
  private readonly auth = inject(AuthService);
  private readonly injector = inject(Injector);
  private readonly carregar = inject(CARREGAR_TOAST);
  private carregamento: Promise<ExibidorDeToast> | null = null;
  private exibidor: ExibidorDeToast | null = null;

  constructor() {
    // O aviso é de quem saiu, e a ação dele, como "Desfazer", agiria na conta de outra pessoa.
    this.auth.encerrada.subscribe(() => this.exibidor?.fechar());
  }

  sucesso(titulo: string, opcoes?: OpcoesToast): void {
    void this.mostrar({ tipo: 'sucesso', titulo, ...opcoes });
  }

  info(titulo: string, opcoes?: OpcoesToast): void {
    void this.mostrar({ tipo: 'info', titulo, ...opcoes });
  }

  erro(titulo: string, opcoes?: OpcoesToast): void {
    void this.mostrar({ tipo: 'erro', titulo, ...opcoes });
  }

  /** Baixa o toast antes de ser preciso, para ele poder avisar até que a rede caiu. */
  preparar(): void {
    this.obterExibidor().catch(() => undefined);
  }

  private async mostrar(dados: DadosToast): Promise<void> {
    const { sessao } = this.auth;
    try {
      const exibidor = await this.obterExibidor();
      if (this.auth.sessao === sessao) exibidor.mostrar(dados);
    } catch (erro) {
      console.error(`O aviso "${dados.titulo}" não pôde ser mostrado`, erro);
    }
  }

  private obterExibidor(): Promise<ExibidorDeToast> {
    this.carregamento ??= this.carregar().then(
      (tipo) => (this.exibidor = this.injector.get(tipo)),
      (erro: unknown) => {
        // Sem rede agora; a próxima chamada tenta de novo.
        this.carregamento = null;
        throw erro;
      },
    );
    return this.carregamento;
  }
}
