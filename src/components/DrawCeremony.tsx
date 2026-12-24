import React from 'react';
import { Team } from '../types';
import { fisherYatesShuffle, roundName, roundOneSlots } from '../lib/tournament';
import { Crest } from './Crest';
import { Button, CloseButton } from './ui';

interface Props {
  teams: Team[];
  onConfirm: (drawOrder: string[]) => void;
  onCancel: () => void;
}

interface Pairing {
  home?: Team;
  away?: Team;
  bye: boolean;
}

const prefersReducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Teams are pulled one at a time. The order they come out in is exactly
 * the order handed to the bracket, so what people see is what gets played.
 */
export const DrawCeremony: React.FC<Props> = ({ teams, onConfirm, onCancel }) => {
  const slots = React.useMemo(() => roundOneSlots(teams.length), [teams.length]);
  const [order, setOrder] = React.useState<string[]>([]);
  const [rolling, setRolling] = React.useState<Team | null>(null);
  const byId = (id: string) => teams.find(t => t.id === id)!;
  const pool = teams.filter(t => !order.includes(t.id));
  const done = pool.length === 0;

  // Group the drawn order into round-one pairings
  const pairings: Pairing[] = [];
  let cursor = 0;
  for (const isReal of slots) {
    const home = order[cursor] ? byId(order[cursor]) : undefined;
    const away = isReal && order[cursor + 1] ? byId(order[cursor + 1]) : undefined;
    pairings.push({ home, away, bye: !isReal });
    cursor += isReal ? 2 : 1;
  }
  const currentIdx = pairings.findIndex(p => !p.home || (!p.bye && !p.away));
  const current = currentIdx >= 0 ? pairings[currentIdx] : undefined;
  const completed = pairings.filter((p, i) => i !== currentIdx && p.home);

  React.useEffect(() => {
    if (!rolling) return;
    // Cycle through the pool briefly before landing, unless motion is reduced
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (prefersReducedMotion() || pool.length === 1) {
      setOrder(o => [...o, pick.id]);
      setRolling(null);
      return;
    }
    let ticks = 0;
    const timer = window.setInterval(() => {
      ticks++;
      if (ticks >= 9) {
        window.clearInterval(timer);
        setOrder(o => [...o, pick.id]);
        setRolling(null);
      } else {
        setRolling(pool[ticks % pool.length]);
      }
    }, 70);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rolling !== null]);

  const drawOne = () => !rolling && pool.length > 0 && setRolling(pool[0]);
  const drawAll = () => setOrder(o => [...o, ...fisherYatesShuffle<Team>(pool).map(t => t.id)]);

  // A plain function, not a component, so the landing animation is not replayed on every render
  const side = ({ team, waiting, label }: { team?: Team; waiting: boolean; label: string }) => (
    <div className="flex flex-col items-center gap-2 text-center min-w-0">
      {team ? (
        <div key={team.id} className="animate-draw-land flex flex-col items-center gap-2">
          <Crest team={team} size={64} />
          <span className="text-[17px] font-bold leading-tight">{team.name}</span>
        </div>
      ) : waiting && rolling ? (
        <div className="flex flex-col items-center gap-2 opacity-70">
          <Crest team={rolling} size={64} />
          <span className="text-[17px] font-bold leading-tight">{rolling.name}</span>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-2">
          <span className="grid h-[72px] w-16 place-items-center rounded-2xl border-2 border-dashed border-white/30 font-condensed text-[30px] font-extrabold text-white/50">?</span>
          <span className="text-[14px] text-white/55">{label}</span>
        </div>
      )}
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-turf text-white">
      <div className="mx-auto flex min-h-full max-w-[760px] flex-col px-5 py-6 sm:py-10">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="font-wide text-[40px] sm:text-[52px] font-extrabold leading-none tracking-[-0.03em]">Qura</h1>
            <p className="mt-2 text-[15px] text-white/70">
              {roundName(0, teams.length)} juftliklari. {done ? 'Hamma jamoa tortildi.' : `Savatda ${pool.length} ta jamoa.`}
            </p>
          </div>
          <CloseButton onClick={onCancel} label="Qurani bekor qilish" className="hover:bg-white/15" />
        </div>

        <div className="mt-6 flex flex-wrap gap-2" aria-label="Savatdagi jamoalar">
          {teams.map(t => (
            <span key={t.id} className={`flex items-center gap-1.5 rounded-full py-1 pl-1.5 pr-3 text-[13px] font-medium ${order.includes(t.id) ? 'bg-white/5 text-white/35' : 'bg-white/12'}`}>
              <Crest team={t} size={18} muted={order.includes(t.id)} />
              {t.name}
            </span>
          ))}
        </div>

        {current && (
          <section className="mt-6 rounded-2xl bg-paper p-5 text-ink shadow-[inset_6px_0_0_var(--color-whistle)]" aria-live="polite">
            <p className="text-[14px] font-semibold text-muted">{currentIdx + 1}-o'yin</p>
            {current.bye ? (
              <div className="mt-4 flex flex-col items-center gap-2 pb-1 text-center">
                <div className="rounded-2xl bg-pitch px-8 py-5 text-white">{side({ team: current.home, waiting: true, label: "Kim o'tadi?" })}</div>
                <p className="text-[14px] text-muted">Bu jamoa o'yinsiz keyingi bosqichga o'tadi</p>
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-3 rounded-2xl bg-pitch px-4 py-6 text-white">
                {side({ team: current.home, waiting: !current.home, label: "Birinchi jamoa" })}
                <span className="font-condensed text-[22px] font-extrabold text-white/60">vs</span>
                {side({ team: current.away, waiting: !!current.home && !current.away, label: "Raqib" })}
              </div>
            )}
          </section>
        )}

        {completed.length > 0 && (
          <section className="mt-6">
            <h2 className="mb-2 text-[14px] font-semibold text-white/65">Aniqlangan juftliklar</h2>
            <ol className="space-y-1.5">
              {pairings.map((p, i) => (i === currentIdx || !p.home ? null : (
                <li key={i} className="flex items-center gap-2.5 rounded-lg bg-white/8 px-3.5 py-2.5 text-[15px] font-semibold">
                  <span className="w-5 font-condensed text-whistle">{i + 1}</span>
                  <Crest team={p.home} size={20} />
                  <span className="truncate">{p.home.name}</span>
                  {p.bye ? (
                    <span className="ml-auto shrink-0 text-[13px] font-medium text-white/55">o'yinsiz o'tadi</span>
                  ) : (
                    <>
                      <span className="text-[12px] font-medium text-white/40">vs</span>
                      <Crest team={p.away} size={20} />
                      <span className="truncate">{p.away?.name}</span>
                    </>
                  )}
                </li>
              )))}
            </ol>
          </section>
        )}

        <div className="mt-auto pt-8 space-y-3">
          {done ? (
            <>
              <Button variant="whistle" size="lg" className="w-full" onClick={() => onConfirm(order)}>Jadvalga o'tkazish</Button>
              <Button variant="onDark" className="w-full" onClick={() => setOrder([])}>Qurani qaytadan tashlash</Button>
            </>
          ) : (
            <>
              <Button variant="whistle" size="lg" className="w-full" onClick={drawOne} disabled={!!rolling}>Jamoani tortish</Button>
              <Button variant="onDark" className="w-full" onClick={drawAll} disabled={!!rolling}>Qolganlarini birdan tortish</Button>
            </>
          )}
          <p className="text-center text-[13px] text-white/55">Juftliklar jadvalga aynan shu tartibda tushadi</p>
        </div>
      </div>
    </div>
  );
};
