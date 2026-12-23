import type { GerarRelatorio, Id } from '@core/models';
import { dia, diaDe } from './datas';
import type { Tabelas } from './tabelas';

type DadosRelatorio = Pick<
  Tabelas,
  'equipes' | 'usuarios' | 'decisoes' | 'acoes' | 'documentos' | 'trechos'
>;

/** Escreve o relatório só com o que está no banco, como a API faria com os números. */
export function redigirRelatorio(
  dados: DadosRelatorio,
  equipeId: Id,
  { periodoInicio, periodoFim }: GerarRelatorio,
): { conteudoMarkdown: string; trechoIds: Id[] } {
  const noPeriodo = (instante: string | null) =>
    instante !== null && diaDe(instante) >= periodoInicio && diaDe(instante) <= periodoFim;
  const nome = (id: Id | null) => dados.usuarios.find((u) => u.id === id)?.nome ?? 'Alguém';
  const formatar = (data: string) => data.split('-').reverse().join('/');

  const equipe = dados.equipes.find((e) => e.id === equipeId)?.nome ?? '';
  const aprovadas = dados.decisoes.filter(
    (d) => d.equipeId === equipeId && d.status === 'Aprovada' && noPeriodo(d.avaliadaEm),
  );
  const acoes = dados.acoes.filter((a) => a.equipeId === equipeId);
  const abertas = acoes.filter((a) => noPeriodo(a.criadoEm));
  const concluidas = acoes.filter((a) => noPeriodo(a.concluidaEm));
  const atrasadas = acoes.filter(
    (a) =>
      (a.status === 'Aberta' || a.status === 'EmAndamento') &&
      a.prazo < dia() &&
      a.prazo >= periodoInicio &&
      a.prazo <= periodoFim,
  );
  const documentos = dados.documentos.filter(
    (d) => d.equipeId === equipeId && noPeriodo(d.criadoEm),
  );

  const trechoIds: Id[] = [];
  const citar = (ids: Id[]) =>
    ids
      .map((id) => {
        if (!trechoIds.includes(id)) trechoIds.push(id);
        return `[${trechoIds.indexOf(id) + 1}]`;
      })
      .join(' ');
  const lista = (itens: string[], vazio: string) =>
    itens.length ? itens.map((item) => `- ${item}`).join('\n') : vazio;

  const conteudoMarkdown = [
    `# Relatório da equipe ${equipe}`,
    `Período de ${formatar(periodoInicio)} a ${formatar(periodoFim)}.`,
    '## Resumo',
    `No período, a equipe teve **${aprovadas.length}** decisões aprovadas, **${abertas.length}** ações criadas, **${concluidas.length}** concluídas e **${atrasadas.length}** em atraso. Entraram **${documentos.length}** documentos no acervo.`,
    '## Decisões aprovadas',
    lista(
      aprovadas.map((d) =>
        `**${d.titulo}**. Proposta por ${nome(d.propostaPorId)} e aprovada por ${nome(d.avaliadaPorId)}. ${d.justificativa} ${citar(d.trechoIds)}`.trim(),
      ),
      'Nenhuma decisão aprovada no período.',
    ),
    '## Ações concluídas',
    lista(
      concluidas.map((a) => `${a.titulo} (${nome(a.responsavelId)})`),
      'Nenhuma ação concluída no período.',
    ),
    '## Ações em atraso',
    lista(
      atrasadas.map((a) => `${a.titulo} (${nome(a.responsavelId)}, prazo ${formatar(a.prazo)})`),
      'Nenhuma ação em atraso.',
    ),
    '## Documentos novos ou substituídos',
    lista(
      documentos.map((d) => d.titulo),
      'Nenhum documento novo no período.',
    ),
  ].join('\n\n');

  return { conteudoMarkdown, trechoIds };
}
