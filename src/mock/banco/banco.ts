import { Injectable } from '@angular/core';
import type { Id, Pessoa } from '@core/models';
import { criarSementes } from './sementes';
import type { LinhaUsuario, LinhaVinculo } from './tabelas';

/** Dados em memória. Recarregar a página volta ao estado inicial. */
@Injectable()
export class BancoMock {
  private readonly tabelas = criarSementes();

  readonly organizacoes = this.tabelas.organizacoes;
  readonly usuarios = this.tabelas.usuarios;
  readonly equipes = this.tabelas.equipes;
  readonly vinculos = this.tabelas.vinculos;
  readonly documentos = this.tabelas.documentos;
  readonly trechos = this.tabelas.trechos;
  readonly perguntas = this.tabelas.perguntas;
  readonly consultas = this.tabelas.consultas;
  readonly decisoes = this.tabelas.decisoes;
  readonly acoes = this.tabelas.acoes;
  readonly relatorios = this.tabelas.relatorios;
  /** Links de "Esqueci a senha" ainda não usados. */
  readonly tokensDeSenha = new Map<string, Id>();

  novoId(): Id {
    return crypto.randomUUID();
  }

  /** Vínculo em aberto; quem já saiu da equipe não conta. */
  vinculo(equipeId: Id, usuarioId: Id): LinhaVinculo | undefined {
    return this.vinculos.find(
      (v) => v.equipeId === equipeId && v.usuarioId === usuarioId && !v.saiuEm,
    );
  }

  usuarioPorEmail(email: string): LinhaUsuario | undefined {
    const procurado = email.trim().toLowerCase();
    return this.usuarios.find((u) => u.email.toLowerCase() === procurado);
  }

  empresaSuspensa(usuario: LinhaUsuario): boolean {
    return this.organizacoes.some((o) => o.id === usuario.organizacaoId && o.status === 'Suspensa');
  }

  pessoa(usuarioId: Id): Pessoa {
    const usuario = this.usuarios.find((u) => u.id === usuarioId);
    return { id: usuarioId, nome: usuario?.nome ?? 'Pessoa removida' };
  }

  nomeDaEquipe(equipeId: Id): string {
    return this.equipes.find((e) => e.id === equipeId)?.nome ?? '';
  }
}
