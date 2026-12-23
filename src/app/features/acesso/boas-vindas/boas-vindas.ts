import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '@core/auth/auth.service';
import { Botao } from '@shared/ui/botao/botao';
import { Ilustracao } from '@shared/ui/ilustracao/ilustracao';

/** Primeira tela do Admin que acabou de criar a conta da empresa. */
@Component({
  selector: 'app-boas-vindas',
  imports: [Botao, Ilustracao, RouterLink],
  templateUrl: './boas-vindas.html',
  styleUrl: './boas-vindas.scss',
})
export class BoasVindas {
  private readonly usuario = inject(AuthService).usuario;

  protected readonly empresa = computed(() => this.usuario()?.organizacaoNome ?? '');
  protected readonly primeiroNome = computed(() => this.usuario()?.nome.split(' ')[0] ?? '');

  protected readonly passos = [
    {
      titulo: 'Criar equipes',
      descricao: 'Uma para cada área, como Jurídico ou Compras.',
      quando: 'Agora',
    },
    {
      titulo: 'Cadastrar pessoas',
      descricao: 'Defina quem dirige e quem colabora em cada equipe.',
      quando: 'Depois da primeira equipe',
    },
    {
      titulo: 'Enviar documentos',
      descricao: 'Com o acervo indexado, o assistente responde citando a fonte.',
      quando: 'Depois da primeira equipe',
    },
  ];
}
