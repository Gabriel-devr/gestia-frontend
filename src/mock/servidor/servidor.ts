import type { HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { BancoMock } from '../banco/banco';
import type { LinhaUsuario } from '../banco/tabelas';
import { ROTAS } from '../dominios';
import { Contexto, ContextoPublico } from './contexto';
import { falha, naoAutenticado, semPermissao } from './erros';
import { encontrarRota, RespostaMock } from './roteador';
import { lerToken } from './token';

export interface PedidoMock {
  metodo: string;
  /** Caminho depois de `/api`, sem query string. */
  caminho: string;
  busca: HttpParams;
  corpo: unknown;
  autorizacao: string | null;
}

/** Faz o papel da API: acha a rota, confere quem pede e devolve uma cópia do resultado. */
@Injectable()
export class ServidorMock {
  private readonly banco = inject(BancoMock);

  atender(pedido: PedidoMock): RespostaMock {
    const encontrada = encontrarRota(ROTAS, pedido.metodo, pedido.caminho);
    if (!encontrada) {
      throw falha(404, `O mock não conhece ${pedido.metodo} ${pedido.caminho}.`);
    }
    const { rota, params } = encontrada;
    const base = [this.banco, params, pedido.busca, pedido.corpo] as const;

    let resultado: unknown;
    if (rota.acesso === 'publico') {
      resultado = rota.responder(new ContextoPublico(...base));
    } else {
      const usuario = this.autenticar(pedido.autorizacao);
      const ehSuperAdmin = usuario.papelSistema === 'SuperAdmin';
      if (rota.acesso !== 'logado' && (rota.acesso === 'SuperAdmin') !== ehSuperAdmin) {
        throw semPermissao();
      }
      resultado = rota.responder(new Contexto([...base], usuario));
    }

    const resposta =
      resultado instanceof RespostaMock ? resultado : new RespostaMock(200, resultado);
    // Sem a cópia, uma tela que alterasse o objeto recebido mudaria o banco.
    return new RespostaMock(resposta.status, structuredClone(resposta.corpo));
  }

  private autenticar(autorizacao: string | null): LinhaUsuario {
    const usuario = this.banco.usuarios.find((u) => u.id === lerToken(autorizacao));
    if (!usuario?.ativo || this.banco.empresaSuspensa(usuario)) throw naoAutenticado();
    return usuario;
  }
}
