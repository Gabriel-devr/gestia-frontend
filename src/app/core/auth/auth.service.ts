import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { api } from '@core/http/api';
import { tratarNaTela } from '@core/http/contexto';
import type {
  Credenciais,
  EquipeResumo,
  Id,
  PapelEquipe,
  RespostaLogin,
  UsuarioAtual,
} from '@core/models';
import {
  catchError,
  finalize,
  map,
  type Observable,
  of,
  shareReplay,
  Subject,
  switchMap,
  tap,
  throwError,
} from 'rxjs';
import { ArmazenamentoSessao } from './armazenamento-sessao';

/** Equipe que a pessoa pode abrir. O papel é nulo para o Admin, que acessa todas sem ser membro. */
export interface EquipeDaSessao {
  equipeId: Id;
  nome: string;
  papel: PapelEquipe | null;
  totalMembros: number;
}

interface DadosDaSessao {
  usuario: UsuarioAtual;
  equipes: EquipeDaSessao[];
}

/** A tela sem permissão relê a sessão; se isso também levasse a ela, seria um laço. */
const SEM_DESVIO = { context: tratarNaTela(403) };

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly armazenamento = inject(ArmazenamentoSessao);

  private readonly _token = signal(this.armazenamento.lerToken());
  private readonly dados = signal<DadosDaSessao | null>(null);
  private readonly equipeSelecionadaId = signal<Id | null>(null);
  private carregamento: Observable<UsuarioAtual | null> | null = null;
  private numeroDaSessao = 0;
  private readonly _encerrada = new Subject<void>();

  /** Avisa quem guarda algo da sessão, como diálogos e toasts abertos, que ela acabou. */
  readonly encerrada = this._encerrada.asObservable();

  readonly token = this._token.asReadonly();
  readonly usuario = computed(() => this.dados()?.usuario ?? null);
  readonly papelSistema = computed(() => this.usuario()?.papelSistema ?? null);
  readonly equipes = computed(() => this.dados()?.equipes ?? []);
  readonly equipeSelecionada = computed(
    () => this.equipes().find((e) => e.equipeId === this.equipeSelecionadaId()) ?? null,
  );
  readonly papelNaEquipe = computed(() => this.equipeSelecionada()?.papel ?? null);

  /**
   * Muda a cada entrada e saída. Comparar o token não basta para reconhecer o que ficou da sessão
   * anterior: quem sai e entra de novo pode receber o mesmo.
   */
  get sessao(): number {
    return this.numeroDaSessao;
  }

  /** 400, 401 e 403 (empresa suspensa) ficam com a tela de login, que os explica no formulário. */
  entrar(credenciais: Credenciais): Observable<UsuarioAtual> {
    return this.http
      .post<RespostaLogin>(api('/auth/login'), credenciais, {
        context: tratarNaTela(400, 401, 403),
      })
      .pipe(switchMap((resposta) => this.iniciarSessao(resposta)));
  }

  /** Abre a sessão com um token recém-emitido, vindo do login ou do cadastro da empresa. */
  iniciarSessao({ token }: RespostaLogin): Observable<UsuarioAtual> {
    this.sair();
    this.armazenamento.gravarToken(token);
    this._token.set(token);
    const sessao = this.sessao;
    return this.buscarDados().pipe(
      catchError((erro: unknown) => {
        // Sem avisar o fim da sessão, que fecharia o toast com o motivo da falha.
        if (this.sessao === sessao) this.limpar();
        return throwError(() => erro);
      }),
    );
  }

  /** Garante os dados do usuário em memória. Emite nulo quando não há sessão. */
  carregar(): Observable<UsuarioAtual | null> {
    const usuario = this.usuario();
    if (usuario || !this._token()) return of(usuario);

    if (!this.carregamento) {
      const carregamento: Observable<UsuarioAtual | null> = this.buscarDados().pipe(
        finalize(() => {
          if (this.carregamento === carregamento) this.carregamento = null;
        }),
        shareReplay(1),
      );
      this.carregamento = carregamento;
    }
    return this.carregamento;
  }

  /** Atualiza as equipes depois de criar uma ou de mudar os próprios vínculos. */
  recarregar(): Observable<UsuarioAtual> {
    return this.buscarDados();
  }

  /** Ignora equipes que a pessoa não acessa. */
  selecionarEquipe(equipeId: Id): void {
    const usuario = this.usuario();
    if (!usuario || !this.acessaEquipe(equipeId)) return;
    this.equipeSelecionadaId.set(equipeId);
    this.armazenamento.gravarEquipe(usuario.id, equipeId);
  }

  acessaEquipe(equipeId: Id): boolean {
    return this.equipes().some((e) => e.equipeId === equipeId);
  }

  papelEm(equipeId: Id): PapelEquipe | null {
    return this.equipes().find((e) => e.equipeId === equipeId)?.papel ?? null;
  }

  /** Encerra a sessão. Quem chama decide para onde navegar. */
  sair(): void {
    this.limpar();
    this._encerrada.next();
  }

  private limpar(): void {
    this.numeroDaSessao++;
    this.armazenamento.apagarToken();
    this._token.set(null);
    this.dados.set(null);
    this.equipeSelecionadaId.set(null);
    this.carregamento = null;
  }

  private buscarDados(): Observable<UsuarioAtual> {
    const sessao = this.sessao;
    return this.http.get<UsuarioAtual>(api('/me'), SEM_DESVIO).pipe(
      switchMap((usuario) =>
        this.buscarEquipes(usuario).pipe(map((equipes): DadosDaSessao => ({ usuario, equipes }))),
      ),
      tap((dados) => {
        // A pessoa pode ter saído ou trocado de conta enquanto a resposta não chegava.
        if (this.sessao === sessao) this.aplicar(dados);
      }),
      map(({ usuario }) => usuario),
    );
  }

  /** `/api/me` só traz vínculos, e o Admin não tem nenhum: para ele valem todas as da empresa. */
  private buscarEquipes(usuario: UsuarioAtual): Observable<EquipeDaSessao[]> {
    if (usuario.papelSistema !== 'Admin') return of(usuario.equipes);
    return this.http.get<EquipeResumo[]>(api('/equipes'), SEM_DESVIO).pipe(
      map((equipes) =>
        equipes.map(({ id, nome, totalMembros }) => ({
          equipeId: id,
          nome,
          papel: null,
          totalMembros,
        })),
      ),
    );
  }

  private aplicar(dados: DadosDaSessao): void {
    this.dados.set(dados);
    const candidatas = [this.equipeSelecionadaId(), this.armazenamento.lerEquipe(dados.usuario.id)];
    const lembrada = candidatas.find((id) => id !== null && this.acessaEquipe(id));
    this.equipeSelecionadaId.set(lembrada ?? dados.equipes[0]?.equipeId ?? null);
  }
}
