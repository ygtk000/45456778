/**
 * Hızlı dokunuş butonları için olay bağlayıcı. iPhone'da iki parmak üst üste değdiğinde "click"
 * olayı iptal edilir; bu yüzden her parmak değişi (pointerdown) ayrı ayrı sayılır.
 * Klavye ve ekran okuyucu (detail === 0 olan click) da çalışmaya devam eder.
 */
export function dokunus<E extends Event = Event>(fn: (e: E) => void) {
  return {
    onPointerDown: (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      fn(e as unknown as E);
    },
    onClick: (e: MouseEvent) => {
      if (e.detail === 0) fn(e as unknown as E);
    },
  };
}
