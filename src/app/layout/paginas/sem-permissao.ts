import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '@core/auth/auth.service';
import { rotaInicial } from '@core/navegacao/rota-inicial';
import { papelExigido } from '@core/navegacao/sem-permissao';
import { Botao } from '@shared/ui/botao/botao';
import { EstadoErro } from '@shared/ui/estados/estado-erro';

interface Explicacao {
  titulo: string;
  descricao: string;
}

/** Diz de quem é a página, qual é o papel da pessoa e como seguir. */
@Component({
  selector: 'app-sem-permissao',
  imports: [Botao, EstadoErro, RouterLink],
  template: `
    <h1 class="so-leitor">Sem permissão</h1>
    <app-estado-erro
      tipo="sem-permissao"
      [titulo]="explicacao().titulo"
      [descricao]="explicacao().descricao"
    >
      <a appBotao variante="secundario" [routerLink]="inicio()">{{ rotuloInicio() }}</a>
    </app-estado-erro>
  `,
  styleUrl: './pagina.scss',
})
export class SemPermissao {
  private readonly auth = inject(AuthService);
  private readonly exige = papelExigido(history.state);

  protected readonly inicio = computed(() => rotaInicial(this.auth));

  protected readonly rotuloInicio = computed(() => {
    if (this.auth.papelSistema() === 'SuperAdmin') return 'Ir para Empresas';
    if (this.auth.papelSistema() === 'Admin') return 'Ir para o Painel da empresa';
    const papel = this.auth.papelNaEquipe();
    if (!papel) return 'Ir para Minhas ações';
    return papel === 'Diretor' ? 'Ir para o Painel' : 'Ir para o Assistente';
  });

  protected readonly explicacao = computed((): Explicacao => {
    const equipe = this.auth.equipeSelecionada();
    if (this.auth.papelSistema() === 'SuperAdmin') {
      return {
        titulo: 'Esta página é de uma empresa',
        descricao: 'A administração da plataforma não tem acesso ao conteúdo das empresas.',
      };
    }
    if (this.exige === 'Admin' || this.exige === 'SuperAdmin') {
      return {
        titulo:
          this.exige === 'Admin'
            ? 'Esta página é só para o admin'
            : 'Esta página é só para a plataforma',
        descricao: 'Se você precisa de algo daqui, fale com o admin da empresa.',
      };
    }
    if (this.exige === 'Diretor' && equipe?.papel === 'Colaborador') {
      return {
        titulo: 'Esta página é só para diretores',
        descricao: `Você é colaborador em ${equipe.nome}. Troque de equipe no topo ou fale com o diretor.`,
      };
    }
    if (this.auth.papelSistema() === 'Admin') {
      return {
        titulo: 'Esta página é só para quem está na equipe',
        descricao: 'O admin cuida das equipes, das pessoas e do acervo.',
      };
    }
    return {
      titulo: 'Você não tem acesso a esta página',
      descricao: 'Ela pode ser de uma equipe da qual você não faz parte. Fale com o diretor.',
    };
  });
}
