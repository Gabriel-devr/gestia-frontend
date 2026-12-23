import type { Consulta, TrechoFonte } from '@core/models';
import { daConsulta } from './origem';
import { agruparTrechos, buscarTrechos } from './trechos';

const trecho = (trechoId: string, texto: string) =>
  ({ trechoId, documentoTitulo: 'Política de Compras', trecho: texto }) as TrechoFonte;
const consulta = (pergunta: string, citacoes: TrechoFonte[]) =>
  ({ id: 'c1', pergunta, resposta: 'Sim, até 12 meses. [1][2]', citacoes }) as Consulta;

describe('trechos para adicionar', () => {
  const cotacoes = trecho('t1', 'Três cotações.');
  const cimento = trecho('t2', 'Consumo contínuo.');

  it('mostra cada trecho uma vez, sem os já vinculados', () => {
    const consultas = [
      consulta('A?', [cotacoes]),
      consulta('B?', [cotacoes, cimento]),
      consulta('C?', [trecho('t3', 'Já vinculado.')]),
    ];
    expect(agruparTrechos(consultas, ['t3'])).toEqual([
      { pergunta: 'A?', trechos: [cotacoes] },
      { pergunta: 'B?', trechos: [cimento] },
    ]);
  });

  it('busca sem depender de acento ou maiúscula', () => {
    const grupos = agruparTrechos([consulta('A?', [cotacoes, cimento])], []);
    expect(buscarTrechos(grupos, ' COTACOES ')).toEqual([{ pergunta: 'A?', trechos: [cotacoes] }]);
    expect(buscarTrechos(grupos, 'politica')[0]?.trechos).toHaveLength(2);
    expect(buscarTrechos(grupos, 'cimento')).toEqual([]);
  });

  it('leva a pergunta e a resposta para o contexto, sem os números', () => {
    expect(daConsulta(consulta('Pode?', [cimento])).campos.contexto).toBe(
      'Pode?\nSim, até 12 meses.',
    );
  });
});
