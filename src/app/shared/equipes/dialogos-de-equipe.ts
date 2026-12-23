import { inject, Injectable } from '@angular/core';
import type { EquipeDetalhe, MembroEquipe, PessoaDaEmpresa, UsuarioDaEmpresa } from '@core/models';
import { Dialogos } from '@shared/ui/dialogo/dialogos';
import { filter, map, type Observable } from 'rxjs';
import { AdicionarMembro, type DadosAdicionarMembro } from './adicionar-membro';
import { CadastrarMembro, type DadosCadastrarMembro } from './cadastrar-membro';
import { CriarEquipe } from './criar-equipe';
import { RedefinirSenhaDeMembro } from './redefinir-senha';

/**
 * Diálogos de equipes e pessoas, usados pelo Admin e pelo Diretor. Cada um salva, avisa num toast
 * e emite o resultado; se a pessoa desistir, só completa.
 */
@Injectable({ providedIn: 'root' })
export class DialogosDeEquipe {
  private readonly dialogos = inject(Dialogos);

  criarEquipe(): Observable<EquipeDetalhe> {
    return this.dialogos
      .abrir<CriarEquipe, EquipeDetalhe>(CriarEquipe)
      .afterClosed()
      .pipe(filter((equipe) => !!equipe));
  }

  adicionarMembro(dados: DadosAdicionarMembro): Observable<MembroEquipe> {
    return this.dialogos
      .abrir<AdicionarMembro, MembroEquipe>(AdicionarMembro, dados)
      .afterClosed()
      .pipe(filter((membro) => !!membro));
  }

  cadastrarMembro(dados: DadosCadastrarMembro = {}): Observable<UsuarioDaEmpresa> {
    return this.dialogos
      .abrir<CadastrarMembro, UsuarioDaEmpresa>(CadastrarMembro, dados)
      .afterClosed()
      .pipe(filter((usuario) => !!usuario));
  }

  redefinirSenha({ id, nome, email }: PessoaDaEmpresa): Observable<void> {
    return this.dialogos
      .abrir<RedefinirSenhaDeMembro, boolean>(RedefinirSenhaDeMembro, { id, nome, email })
      .afterClosed()
      .pipe(
        filter((redefiniu) => redefiniu === true),
        map(() => undefined),
      );
  }
}
