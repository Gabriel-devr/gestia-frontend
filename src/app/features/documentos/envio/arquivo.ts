import { MIME_DOCX, MIME_PDF, TAMANHO_MAXIMO_ARQUIVO, TIPOS_ARQUIVO_ACEITOS } from '@core/models';

const MEGA = 1024 * 1024;

/** "8,4 MB". Arredonda para cima, para o limite estourado nunca aparecer como "20 MB". */
export function emMegabytes(bytes: number): string {
  const valor = Math.ceil((bytes / MEGA) * 10) / 10;
  return valor.toLocaleString('pt-BR', { maximumFractionDigits: 1 });
}

/**
 * Sem um programa que abra DOCX, o sistema da pessoa não informa o tipo do arquivo. Nesse caso
 * ele é deduzido da extensão, porque a API confere o tipo.
 */
export function comTipo(arquivo: File): File {
  if (arquivo.type) return arquivo;
  const extensao = arquivo.name.split('.').pop()?.toLowerCase();
  const type = { pdf: MIME_PDF, docx: MIME_DOCX }[extensao ?? ''];
  return type ? new File([arquivo], arquivo.name, { type }) : arquivo;
}

/** Diz por que o arquivo não serve e como resolver; nulo se ele serve. */
export function recusar({ type, size }: File): string | null {
  if (!TIPOS_ARQUIVO_ACEITOS.includes(type)) {
    return 'Este formato não é aceito. Salve o arquivo como PDF ou DOCX.';
  }
  if (size === 0) return 'O arquivo está vazio. Confira se ele abre no seu computador.';
  if (size > TAMANHO_MAXIMO_ARQUIVO) {
    const limite = emMegabytes(TAMANHO_MAXIMO_ARQUIVO);
    const comoReduzir =
      type === MIME_PDF ? 'Divida ou comprima o PDF.' : 'Divida o documento ou reduza as imagens.';
    return `O arquivo tem ${emMegabytes(size)} MB e o limite é ${limite} MB. ${comoReduzir}`;
  }
  return null;
}
