/**
 * Servidor fora do ar ou lento. As telas que mostram isso no lugar do conteúdo, com "Tentar de
 * novo", passam a lista a `tratarNaTela` para o mesmo erro não aparecer também num toast.
 */
export const FALHAS_DO_SERVIDOR = [0, 408, 429, 500, 502, 503, 504] as const;
