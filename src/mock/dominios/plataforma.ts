import { type EmpresaDaPlataforma, STATUS_ORGANIZACAO, type StatusOrganizacao } from '@core/models';
import type { BancoMock } from '../banco/banco';
import { noMesAtual } from '../banco/datas';
import type { LinhaOrganizacao } from '../banco/tabelas';
import { naoEncontrado, validar } from '../servidor/erros';
import { rota, type Rota } from '../servidor/roteador';

/** Só cadastro e contadores: nada do que a empresa escreveu passa por aqui. */
function verEmpresa(banco: BancoMock, linha: LinhaOrganizacao): EmpresaDaPlataforma {
  const equipes = new Set(
    banco.equipes.filter((e) => e.organizacaoId === linha.id).map((e) => e.id),
  );
  const { usoInicial, ...cadastro } = linha;
  return {
    ...cadastro,
    totalUsuarios:
      usoInicial.usuarios + banco.usuarios.filter((u) => u.organizacaoId === linha.id).length,
    totalDocumentos:
      usoInicial.documentos + banco.documentos.filter((d) => equipes.has(d.equipeId)).length,
    consultasNoMes:
      usoInicial.consultasNoMes +
      banco.consultas.filter((c) => equipes.has(c.equipeId) && noMesAtual(c.criadoEm)).length,
  };
}

export const rotasPlataforma: Rota[] = [
  rota('GET', '/plataforma/empresas', 'SuperAdmin', (ctx) => {
    const status = ctx.filtro('status');
    const busca = ctx.filtro('busca')?.trim().toLowerCase() ?? '';
    const digitos = busca.replace(/[.\-/]/g, '');
    return ctx.banco.organizacoes
      .filter((o) => !status || o.status === status)
      .filter(
        (o) =>
          !busca ||
          o.nome.toLowerCase().includes(busca) ||
          (digitos !== '' &&
            o.cnpj
              .replace(/[.\-/]/g, '')
              .toLowerCase()
              .includes(digitos)),
      )
      .map((o) => verEmpresa(ctx.banco, o))
      .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  }),

  rota('PATCH', '/plataforma/empresas/:id/status', 'SuperAdmin', (ctx) => {
    const { status } = ctx.corpo<{ status: StatusOrganizacao }>();
    const empresa = ctx.banco.organizacoes.find((o) => o.id === ctx.param('id'));
    if (!empresa) throw naoEncontrado('Esta empresa');
    validar({ status: !STATUS_ORGANIZACAO.some((s) => s === status) && 'Status inválido.' });
    if (status) empresa.status = status;
    return verEmpresa(ctx.banco, empresa);
  }),
];
