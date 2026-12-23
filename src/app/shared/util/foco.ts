/**
 * Leva o foco ao primeiro campo com erro depois de um envio inválido. Espera o próximo quadro,
 * porque o `aria-invalid` só é escrito quando a tela é redesenhada.
 */
export function focarPrimeiroErro(formulario: HTMLElement): void {
  requestAnimationFrame(() => {
    formulario.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  });
}
