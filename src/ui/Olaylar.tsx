import type { Channel } from '../data/rektor';
import { formatDuration } from '../engine/format';
import { eventDef, queue } from '../engine/rektor';
import type { GameState } from '../engine/state';
import { efekt } from '../ses';

interface Props {
  state: GameState;
  channel: Channel;
  now: number;
  onChoose: (uid: number, choice: number) => void;
}

const EMPTY: Record<Channel, string> = {
  inbox: 'Gelen kutusu boş. Nurten Hanım bunun geçici olduğunu hatırlatır.',
  dm: 'Yeni mesaj yok. Öğrenciler büyük ihtimalle sınavda.',
  takvim: 'Takvimde bekleyen görüşme yok.',
};

/** Bir kanaldaki bekleyen olaylar ve seçim düğmeleri. */
export function Olaylar({ state, channel, now, onChoose }: Props) {
  const items = queue(state, channel);
  if (!items.length) return <p class="bos">{EMPTY[channel]}</p>;
  return (
    <ul class={`olaylar olaylar-${channel}`}>
      {items.map((inst) => {
        const def = eventDef(inst.defId);
        if (!def) return null;
        return (
          <li key={inst.uid}>
            <div class="olay-kimden">
              {def.from}
              {inst.expiresAt !== undefined && <span class="kalan"> · {formatDuration((inst.expiresAt - now) / 1000)} kaldı</span>}
            </div>
            <p>{def.text}</p>
            <div class="secimler">
              {def.choices.map((c, i) => (
                <button
                  onClick={() => {
                    efekt('secim');
                    onChoose(inst.uid, i);
                  }}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
