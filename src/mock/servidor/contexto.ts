import type { HttpParams } from '@angular/common/http';
import type { Id, PapelEquipe } from '@core/models';
import type { BancoMock } from '../banco/banco';
import type { LinhaEquipe, LinhaUsuario } from '../banco/tabelas';
import { naoEncontrado, semPermissao } from './erros';

/** O que uma rota aberta a qualquer um enxerga do pedido. */
export class ContextoPublico {
  constructor(
    readonly banco: BancoMock,
    private readonly params: Record<string, string>,
    private readonly busca: HttpParams,
    private readonly conteudo: unknown,
  ) {}

  /** O corpo não é confiável: os campos chegam opcionais e cada rota os valida. */
  corpo<T>(): Partial<T> {
    return (this.conteudo ?? {}) as Partial<T>;
  }

  formulario(): FormData {
    return this.conteudo instanceof FormData ? this.conteudo : new FormData();
  }

  param(nome: string): string {
    return this.params[nome] ?? '';
  }

  filtro(nome: string): string | null {
    return this.busca.get(nome);
  }
}

/** Pedido de alguém logado, com as regras de acesso que valem para todos os domínios. */
export class Contexto extends ContextoPublico {
  constructor(
    base: ConstructorParameters<typeof ContextoPublico>,
    readonly usuario: LinhaUsuario,
  ) {
    super(...base);
  }

  get ehAdmin(): boolean {
    return this.usuario.papelSistema === 'Admin';
  }

  get organizacaoId(): Id {
    if (!this.usuario.organizacaoId) throw semPermissao();
    return this.usuario.organizacaoId;
  }

  /** Equipe de outra empresa responde 404: nem a existência dela pode vazar. */
  equipe(equipeId = this.param('equipeId')): LinhaEquipe {
    const equipe = this.banco.equipes.find(
      (e) => e.id === equipeId && e.organizacaoId === this.organizacaoId,
    );
    if (!equipe) throw naoEncontrado('Esta equipe');
    return equipe;
  }

  papelEm(equipeId: Id): PapelEquipe | null {
    return this.banco.vinculo(equipeId, this.usuario.id)?.papel ?? null;
  }

  dirige(equipeId: Id): boolean {
    return this.papelEm(equipeId) === 'Diretor';
  }

  equipesDirigidas(): LinhaEquipe[] {
    return this.banco.equipes.filter((e) => this.dirige(e.id));
  }

  /**
   * O Admin alcança a empresa toda, menos a própria senha. O Diretor, só os colaboradores das
   * equipes que dirige, e nunca quem também dirige alguma: com a senha nova, ele poderia agir na
   * outra equipe.
   */
  podeRedefinirSenha(usuarioId: Id): boolean {
    if (usuarioId === this.usuario.id) return false;
    if (this.ehAdmin) return true;
    if (this.banco.equipes.some((e) => this.banco.vinculo(e.id, usuarioId)?.papel === 'Diretor')) {
      return false;
    }
    return this.equipesDirigidas().some(
      (e) => this.banco.vinculo(e.id, usuarioId)?.papel === 'Colaborador',
    );
  }

  exigirAdmin(): void {
    if (!this.ehAdmin) throw semPermissao();
  }

  /** Mesma ideia das políticas `DiretorDaEquipe` e `MembroDaEquipe` da API. */
  exigirNaEquipe(papeis: PapelEquipe[], { admin = false } = {}): LinhaEquipe {
    const equipe = this.equipe();
    const papel = this.papelEm(equipe.id);
    if (!(papel && papeis.includes(papel)) && !(admin && this.ehAdmin)) throw semPermissao();
    return equipe;
  }

  /** Leitura do que é da equipe: membros e o Admin da empresa. */
  exigirLeitura(): LinhaEquipe {
    return this.exigirNaEquipe(['Diretor', 'Colaborador'], { admin: true });
  }

  /** Gestão de acervo e de pessoas: Diretor da equipe e Admin. */
  exigirGestao(): LinhaEquipe {
    return this.exigirNaEquipe(['Diretor'], { admin: true });
  }
}
