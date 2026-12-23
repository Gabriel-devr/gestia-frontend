import type { EquipeDaSessao } from '@core/auth/auth.service';
import type { PapelSistema } from '@core/models';
import type { NomeIcone } from '@shared/ui/icone/icones';

export interface ItemDeMenu {
  rotulo: string;
  icone: NomeIcone;
  rota: string;
  /** Outros começos de endereço que pertencem ao item. */
  tambemEm?: string;
}

export interface GrupoDeMenu {
  rotulo: string;
  itens: ItemDeMenu[];
}

const MINHAS_ACOES: ItemDeMenu = {
  rotulo: 'Minhas ações',
  icone: 'sucesso',
  rota: '/minhas-acoes',
};

/** Só o que a pessoa pode fazer, conforme o papel dela na equipe selecionada. */
export function montarMenu(
  papel: PapelSistema | null,
  equipe: EquipeDaSessao | null,
): GrupoDeMenu[] {
  switch (papel) {
    case 'SuperAdmin':
      return [
        {
          rotulo: 'Plataforma',
          itens: [{ rotulo: 'Empresas', icone: 'empresa', rota: '/plataforma/empresas' }],
        },
      ];
    case 'Admin':
      return menuDoAdmin(equipe);
    case 'Usuario':
      return equipe ? menuDaEquipe(equipe) : [{ rotulo: 'Pessoal', itens: [MINHAS_ACOES] }];
    default:
      return [];
  }
}

function menuDoAdmin(equipe: EquipeDaSessao | null): GrupoDeMenu[] {
  return [
    {
      rotulo: 'Empresa',
      itens: [
        {
          rotulo: 'Painel da empresa',
          icone: 'painel',
          rota: '/empresa/painel',
          tambemEm: '/empresa/boas-vindas',
        },
        { rotulo: 'Equipes', icone: 'pessoas', rota: '/empresa/equipes' },
        { rotulo: 'Usuários', icone: 'pessoa', rota: '/empresa/usuarios' },
      ],
    },
    {
      rotulo: 'Acervo',
      itens: [
        {
          rotulo: 'Documentos',
          icone: 'documento',
          // Documento é sempre de uma equipe. Sem nenhuma, a tela de Equipes explica o que falta.
          rota: equipe ? `/equipes/${equipe.equipeId}/documentos` : '/empresa/equipes',
        },
      ],
    },
  ];
}

function menuDaEquipe({ equipeId, papel }: EquipeDaSessao): GrupoDeMenu[] {
  const base = `/equipes/${equipeId}`;
  const assistente: ItemDeMenu = {
    rotulo: 'Assistente',
    icone: 'conversa',
    rota: `${base}/assistente`,
  };
  const dirige = papel === 'Diretor';
  const pessoal: GrupoDeMenu = {
    rotulo: 'Pessoal',
    itens: [
      MINHAS_ACOES,
      {
        rotulo: 'Minhas decisões',
        icone: 'ideia',
        rota: `${base}/minhas-decisoes`,
        // Para o Colaborador, propor e ver o detalhe fazem parte daqui.
        ...(dirige ? {} : { tambemEm: `${base}/decisoes` }),
      },
    ],
  };
  if (!dirige) return [{ rotulo: 'Equipe', itens: [assistente] }, pessoal];

  return [
    {
      rotulo: 'Equipe',
      itens: [
        { rotulo: 'Painel', icone: 'painel', rota: `${base}/painel` },
        assistente,
        { rotulo: 'Documentos', icone: 'documento', rota: `${base}/documentos` },
        { rotulo: 'Decisões', icone: 'balanca', rota: `${base}/decisoes` },
        { rotulo: 'Ações', icone: 'lista', rota: `${base}/acoes` },
        { rotulo: 'Relatórios', icone: 'relatorio', rota: `${base}/relatorios` },
        { rotulo: 'Equipes', icone: 'pessoas', rota: '/minhas-equipes' },
      ],
    },
    pessoal,
  ];
}

const dentroDe = (caminho: string, base: string | undefined) =>
  !!base && (caminho === base || caminho.startsWith(`${base}/`));

export function estaNoItem(caminho: string, item: ItemDeMenu): boolean {
  return dentroDe(caminho, item.rota) || dentroDe(caminho, item.tambemEm);
}

/**
 * Para onde ir ao trocar de equipe: a mesma tela, se existir no menu da nova; nulo quando a
 * pessoa não está numa tela de equipe e pode ficar onde está. O resto vai para o início do papel.
 */
export function telaNaOutraEquipe(
  caminho: string,
  menu: GrupoDeMenu[],
  equipeId: string,
): string | null | 'inicio' {
  if (caminho.startsWith('/sem-permissao')) return 'inicio';
  const [, tela] = /^\/equipes\/[^/]+\/([^/]+)/.exec(caminho) ?? [];
  if (!tela) return null;
  const rota = `/equipes/${equipeId}/${tela}`;
  return menu.some((g) => g.itens.some((i) => i.rota === rota)) ? rota : 'inicio';
}
