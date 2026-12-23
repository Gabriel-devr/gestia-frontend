import type { GerarRelatorio, Id, NumerosDoPeriodo } from '@core/models';
import { dia, diaDe } from './datas';
import type { Tabelas } from './tabelas';
import { maisAntigas, maisRecentes } from './visoes';

type DadosRelatorio = Pick<Tabelas, 'decisoes' | 'acoes' | 'documentos' | 'trechos'>;

interface RelatorioRedigido {
  numeros: NumerosDoPeriodo;
  conteudoMarkdown: string;
  trechoIds: Id[];
}

const POR_EXTENSO = ['', 'uma', 'duas', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove'];
const minuscula = (texto: string) => texto.charAt(0).toLowerCase() + texto.slice(1);
const maiuscula = (texto: string) => texto.charAt(0).toUpperCase() + texto.slice(1);

/** "duas ações", "uma ação", "nenhuma ação". */
function contar(total: number, singular: string, plural: string): string {
  if (total === 0) return `nenhuma ${singular}`;
  return `${POR_EXTENSO[total] ?? total} ${total === 1 ? singular : plural}`;
}

const enumerar = (itens: string[]) =>
  new Intl.ListFormat('pt-BR', { type: 'conjunction' }).format(itens);

/** Escreve o relatório só com o que está no banco, como a API faria com os números. */
export function redigirRelatorio(
  dados: DadosRelatorio,
  equipeId: Id,
  { periodoInicio, periodoFim }: GerarRelatorio,
): RelatorioRedigido {
  const noPeriodo = (instante: string | null) =>
    instante !== null && diaDe(instante) >= periodoInicio && diaDe(instante) <= periodoFim;
  const daEquipe = <T extends { equipeId: Id; criadoEm: string }>(linhas: T[]) =>
    linhas.filter((l) => l.equipeId === equipeId && noPeriodo(l.criadoEm));

  const decisoes = daEquipe(dados.decisoes).sort(maisRecentes);
  const aprovadas = decisoes.filter((d) => d.status === 'Aprovada');
  const aguardando = decisoes.filter((d) => d.status === 'AguardandoAprovacao');
  const acoes = daEquipe(dados.acoes);
  const concluidas = acoes.filter((a) => a.status === 'Concluida');
  const emAndamento = acoes.filter((a) => a.status === 'EmAndamento');
  const atrasadas = acoes.filter(
    (a) => (a.status === 'Aberta' || a.status === 'EmAndamento') && a.prazo < dia(),
  );
  const documentos = daEquipe(dados.documentos).sort(maisAntigas);

  const trechoIds: Id[] = [];
  /** O que a primeira fonte da decisão diz, com o número dela. */
  const citar = (ids: Id[]): string => {
    const trecho = dados.trechos.find((t) => t.id === ids[0]);
    if (!trecho) return '';
    if (!trechoIds.includes(trecho.id)) trechoIds.push(trecho.id);
    return ` ${trecho.afirmacao} [${trechoIds.indexOf(trecho.id) + 1}]`;
  };

  const paragrafos = [
    '## Decisões',
    `A equipe propôs ${contar(decisoes.length, 'decisão', 'decisões')}.` +
      (aprovadas.length
        ? ` ${maiuscula(contar(aprovadas.length, 'foi aprovada', 'foram aprovadas'))}: ${enumerar(aprovadas.map((d) => minuscula(d.titulo)))}.${citar(aprovadas[0]?.trechoIds ?? [])}`
        : ''),
  ];
  const [recente] = aguardando;
  if (recente) {
    paragrafos.push(
      `${maiuscula(contar(aguardando.length, 'aguarda', 'aguardam'))} avaliação. A mais recente: ${minuscula(recente.titulo)}.${citar(recente.trechoIds)}`,
    );
  }
  paragrafos.push(
    '## Ações',
    acoes.length
      ? `A equipe criou ${contar(acoes.length, 'ação', 'ações')}: ${contar(concluidas.length, 'foi concluída', 'foram concluídas')} e ${contar(emAndamento.length, 'está em andamento', 'estão em andamento')}.` +
          (concluidas.length
            ? ` Concluído: ${enumerar(concluidas.map((a) => minuscula(a.titulo)))}.`
            : '') +
          (atrasadas.length
            ? ` ${maiuscula(contar(atrasadas.length, 'passou', 'passaram'))} do prazo: ${enumerar(atrasadas.map((a) => minuscula(a.titulo)))}.`
            : ' Nenhuma passou do prazo.')
      : 'Nenhuma ação foi criada no período.',
    '## Documentos',
    documentos.length
      ? `Documentos enviados: ${enumerar(documentos.map((d) => d.titulo))}.` +
          documentos
            .filter((d) => d.erroIndexacao)
            .map((d) => ` A indexação de ${d.titulo} falhou. ${d.erroIndexacao}`)
            .join('')
      : 'Nenhum documento foi enviado no período.',
  );

  return {
    numeros: {
      decisoesPropostas: decisoes.length,
      decisoesAprovadas: aprovadas.length,
      decisoesAguardando: aguardando.length,
      acoes: acoes.length,
      acoesConcluidas: concluidas.length,
      acoesAtrasadas: atrasadas.length,
      documentosEnviados: documentos.length,
    },
    conteudoMarkdown: paragrafos.join('\n\n'),
    trechoIds,
  };
}
