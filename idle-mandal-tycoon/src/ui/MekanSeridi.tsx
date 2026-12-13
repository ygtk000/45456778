import { ISLETMELER, Mekan } from '../data/isletme';
import { acikMi } from '../engine/isletme';
import type { GameState } from '../engine/state';
import { Ikon } from './Ikon';

/**
 * Mekân şeridi: kumandanın üstüne dayanan sekmeler (Rektörlük, Kantin, Arsa, Çiftlik).
 * Kilitli işletmeler kilitle görünür; dokununca portföy (ihale) açılır.
 */
export function MekanSeridi({ state, onSec, onKilitli }: { state: GameState; onSec: (m: Mekan) => void; onKilitli: () => void }) {
  const sekmeler: { id: Mekan; ad: string; acik: boolean }[] = [
    { id: 'rektorluk', ad: 'Rektörlük', acik: true },
    ...ISLETMELER.map((i) => ({ id: i.id as Mekan, ad: i.ad, acik: acikMi(state, i.id) })),
  ];
  return (
    <nav class="mekan-seridi" aria-label="Mekânlar">
      {sekmeler.map((s) => (
        <button
          key={s.id}
          class={`mekan-sekme ${state.mekan === s.id ? 'secili' : ''} ${s.acik ? '' : 'kilitli'}`}
          aria-current={state.mekan === s.id ? 'page' : undefined}
          onClick={() => (s.acik ? onSec(s.id) : onKilitli())}
        >
          <Ikon ad={s.acik ? s.id : 'kilit'} boyut={18} />
          <span>{s.ad}</span>
        </button>
      ))}
    </nav>
  );
}
