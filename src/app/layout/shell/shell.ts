import { Component, computed, effect, type ElementRef, inject, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { AuthService, type EquipeDaSessao } from '@core/auth/auth.service';
import { rotaDeLogin } from '@core/navegacao/para-login';
import { rotaInicial } from '@core/navegacao/rota-inicial';
import { filter, map, startWith } from 'rxjs';
import { caminhoAtual } from '../navegacao/caminho-atual';
import { montarMenu, telaNaOutraEquipe } from '../navegacao/menus';
import { MenuLateral } from './menu-lateral';
import { MenuUsuario } from './menu-usuario';
import { Movimento } from './movimento';
import { SeletorEquipe } from './seletor-equipe';

/**
 * Moldura das telas de quem entrou: menu à esquerda, contexto e conta no topo.
 *
 * O conteúdo recebe 40 px de margem. Uma tela que precise ir até as bordas, como o Assistente com
 * o histórico, declara `data: { semMargem: true }` na rota.
 */
@Component({
  selector: 'app-shell',
  imports: [MenuLateral, MenuUsuario, Movimento, RouterOutlet, SeletorEquipe],
  templateUrl: './shell.html',
  styleUrl: './shell.scss',
})
export class Shell {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly conteudo = viewChild.required<ElementRef<HTMLElement>>('conteudo');

  protected readonly caminho = caminhoAtual();
  protected readonly usuario = this.auth.usuario;
  protected readonly equipes = this.auth.equipes;
  protected readonly ehAdmin = computed(() => this.auth.papelSistema() === 'Admin');
  protected readonly ehPlataforma = computed(() => this.auth.papelSistema() === 'SuperAdmin');
  protected readonly empresa = computed(() => this.usuario()?.organizacaoNome ?? 'Plataforma');
  protected readonly grupos = computed(() =>
    montarMenu(this.auth.papelSistema(), this.auth.equipeSelecionada()),
  );
  /** O Admin só escolhe equipe onde a tela é de uma equipe, como Documentos. */
  protected readonly equipeNoTopo = computed(() => {
    const semEquipe = this.ehAdmin() && !this.caminho().startsWith('/equipes/');
    return semEquipe ? null : this.auth.equipeSelecionada();
  });

  protected readonly semMargem = toSignal(
    this.router.events.pipe(
      filter((evento) => evento instanceof NavigationEnd),
      startWith(null),
      map(() => {
        let rota = this.router.routerState.snapshot.root;
        while (rota.firstChild) rota = rota.firstChild;
        return rota.data['semMargem'] === true;
      }),
    ),
    { initialValue: false },
  );

  constructor() {
    // Ao mudar de tela, o foco sai do menu e vai para o conteúdo, como numa página nova.
    let anterior: string | null = null;
    effect(() => {
      const caminho = this.caminho();
      if (anterior !== null && anterior !== caminho) {
        this.conteudo().nativeElement.focus({ preventScroll: true });
      }
      anterior = caminho;
    });
  }

  protected irParaConteudo(evento: Event): void {
    evento.preventDefault();
    this.conteudo().nativeElement.focus();
  }

  protected trocarEquipe(equipe: EquipeDaSessao): void {
    if (equipe.equipeId === this.auth.equipeSelecionada()?.equipeId) return;
    const menu = montarMenu(this.auth.papelSistema(), equipe);
    const destino = telaNaOutraEquipe(this.caminho(), menu, equipe.equipeId);
    const anterior = this.auth.equipeSelecionada();
    this.auth.selecionarEquipe(equipe.equipeId);
    if (!destino) return;
    void this.router
      .navigateByUrl(destino === 'inicio' ? rotaInicial(this.auth) : destino)
      .then((foi) => {
        // A pessoa desistiu de sair da tela: o topo volta a mostrar a equipe dela.
        const continua = this.auth.equipeSelecionada()?.equipeId === equipe.equipeId;
        if (foi === false && anterior && continua) this.auth.selecionarEquipe(anterior.equipeId);
      });
  }

  protected sair(): void {
    this.auth.encerrar();
    void this.router.navigateByUrl(rotaDeLogin(this.caminho()));
  }
}
