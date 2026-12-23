import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '@core/auth/auth.service';
import { mensagemDoErro } from '@core/http/problema';
import { BancoMock } from '../banco/banco';
import type { LinhaUsuario } from '../banco/tabelas';
import { verEquipesDoUsuario } from '../banco/visoes';

interface GrupoDeContas {
  empresa: string;
  contas: { id: string; rotulo: string }[];
}

/** Atalho dos testes: entra como qualquer pessoa sem passar pela tela de login. */
@Component({
  selector: 'app-troca-usuario',
  template: `
    <details (toggle)="atualizar()">
      <summary>Dados de teste</summary>
      <label for="mock-usuario">Entrar como</label>
      <select id="mock-usuario" [disabled]="trocando()" (change)="trocar($event)">
        <option value="" disabled [selected]="!atualId()">Escolha uma pessoa</option>
        @for (grupo of grupos(); track grupo.empresa) {
          <optgroup [label]="grupo.empresa">
            @for (conta of grupo.contas; track conta.id) {
              <option [value]="conta.id" [selected]="conta.id === atualId()">
                {{ conta.rotulo }}
              </option>
            }
          </optgroup>
        }
      </select>
      <p role="status">{{ aviso() }}</p>
    </details>
  `,
  styles: `
    /* Uma aba no alto da janela: na barra superior e nas telas de acesso, essa faixa é vazia. */
    :host {
      position: fixed;
      top: 0;
      left: 60%;
      z-index: 900;
      font: 12px/20px system-ui;
    }

    details {
      width: max-content;
      max-width: 320px;
      padding: 0 10px;
      border: 1px dashed #6b6b6b;
      border-top: 0;
      border-radius: 0 0 6px 6px;
      background: #fff;
      color: #222;
    }

    details[open] {
      padding-bottom: 8px;
    }

    summary {
      cursor: pointer;
    }

    label {
      display: block;
      margin-top: 8px;
    }

    select {
      width: 100%;
      margin-top: 4px;
      padding: 6px;
      font: inherit;
    }

    p {
      margin: 4px 0 0;
      color: #a3160f;
    }
  `,
})
export class TrocaUsuario {
  private readonly banco = inject(BancoMock);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly trocando = signal(false);
  protected readonly aviso = signal('');
  protected readonly grupos = signal<GrupoDeContas[]>([]);
  protected readonly atualId = computed(() => this.auth.usuario()?.id ?? null);

  /** Relê o banco ao abrir, para incluir quem foi cadastrado durante o teste. */
  protected atualizar(): void {
    const empresas = [{ id: null, nome: 'Plataforma' }, ...this.banco.organizacoes];
    this.grupos.set(
      empresas
        .map(({ id, nome }) => ({
          empresa: nome,
          contas: this.banco.usuarios
            .filter((u) => u.organizacaoId === id)
            .map((u) => ({ id: u.id, rotulo: `${u.nome} (${this.descrever(u)})` })),
        }))
        .filter((grupo) => grupo.contas.length > 0),
    );
  }

  protected trocar(evento: Event): void {
    const seletor = evento.target as HTMLSelectElement;
    const conta = this.banco.usuarios.find((u) => u.id === seletor.value);
    if (!conta) return;

    this.trocando.set(true);
    this.aviso.set('');
    this.auth.entrar({ email: conta.email, senha: conta.senha }).subscribe({
      next: () => {
        this.trocando.set(false);
        void this.router.navigateByUrl('/');
      },
      error: (erro: unknown) => {
        this.trocando.set(false);
        this.aviso.set(mensagemDoErro(erro));
        seletor.value = this.atualId() ?? '';
      },
    });
  }

  private descrever(usuario: LinhaUsuario): string {
    if (!usuario.ativo) return 'conta desativada';
    if (this.banco.empresaSuspensa(usuario)) return 'empresa suspensa';
    if (usuario.papelSistema !== 'Usuario') return usuario.papelSistema;
    const equipes = verEquipesDoUsuario(this.banco, usuario.id);
    return equipes.map((e) => `${e.papel} em ${e.nome}`).join(', ') || 'sem equipe';
  }
}
