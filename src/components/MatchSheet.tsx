import React from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Plus, Trash2, Undo2 } from 'lucide-react';
import { EventType, Match, MatchEvent, Team } from '../types';
import { useTournamentStore } from '../store';
import { decideWinner, roundName } from '../lib/tournament';
import { Crest } from './Crest';
import { BallIcon, Button, CardChip, CloseButton, Sheet } from './ui';

interface Props {
  match: Match;
  roundIdx: number;
  onClose: () => void;
}

const EVENT_LABEL: Record<EventType, string> = { goal: 'gol', yellow: 'sariq kartochka', red: 'qizil kartochka' };

const EventIcon: React.FC<{ type: EventType }> = ({ type }) =>
  type === 'goal' ? <BallIcon /> : <CardChip color={type === 'yellow' ? 'yellow' : 'red'} className="mx-[3px] !w-3 !h-4" />;

const Chip: React.FC<{ active?: boolean; onClick: () => void; children: React.ReactNode; muted?: boolean }> = ({ active, onClick, children, muted }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className={`min-h-11 rounded-lg border px-3.5 py-2 text-[14.5px] font-medium transition-colors ${active ? 'border-pitch bg-pitch text-white' : muted ? 'border-dashed border-line bg-transparent text-muted hover:text-ink' : 'border-line bg-paper hover:border-pitch'}`}
  >
    {children}
  </button>
);

/**
 * Result entry designed for one thumb at the touchline:
 * "+ Gol" under a team, tap the scorer, done. Assist and minute are optional follow-ups.
 */
type Picker =
  | { step: 'scorer'; teamId: string }
  | { step: 'assist'; eventId: string; teamId: string }
  | { step: 'card'; teamId: string; color: 'yellow' | 'red' };

export const MatchSheet: React.FC<Props> = ({ match, roundIdx, onClose }) => {
  const { teams, rounds, saveResult } = useTournamentStore();
  const home = teams.find(t => t.id === match.homeTeamId)!;
  const away = teams.find(t => t.id === match.awayTeamId)!;
  const [events, setEvents] = React.useState<MatchEvent[]>(match.events);
  const [penaltyWinnerId, setPenaltyWinnerId] = React.useState<string | undefined>(match.penaltyWinnerId);
  const [picker, setPicker] = React.useState<Picker | null>(null);
  const [minute, setMinute] = React.useState('');
  const [confirmReset, setConfirmReset] = React.useState(false);

  const goals = (id: string) => events.filter(e => e.type === 'goal' && e.teamId === id).length;
  const h = goals(home.id);
  const a = goals(away.id);
  const level = h === a;
  const winner = decideWinner({ ...match, events, penaltyWinnerId: level ? penaltyWinnerId : undefined });
  const laterRounds = rounds.length - 1 > roundIdx;
  const winnerChanges = match.status === 'finished' && laterRounds && match.winnerTeamId !== winner;
  const teamOf = (id: string): Team => (id === home.id ? home : away);
  const changed = JSON.stringify(events) !== JSON.stringify(match.events) || (level ? penaltyWinnerId : undefined) !== match.penaltyWinnerId;

  const addGoal = (teamId: string, player: string) => {
    const id = uuidv4();
    setEvents(prev => [...prev, { id, type: 'goal', teamId, player }]);
    setMinute('');
    setPicker({ step: 'assist', eventId: id, teamId });
  };

  const finishAssist = (assist?: string) => {
    if (picker?.step !== 'assist') return;
    const m = parseInt(minute, 10);
    setEvents(prev => prev.map(e => (e.id === picker.eventId ? { ...e, assist: assist || undefined, minute: Number.isFinite(m) && m > 0 ? m : undefined } : e)));
    setPicker(null);
  };

  const addCard = (teamId: string, color: 'yellow' | 'red', player: string) => {
    setEvents(prev => [...prev, { id: uuidv4(), type: color, teamId, player }]);
    setPicker(null);
  };

  const save = () => {
    if (!winner) return;
    if (winnerChanges && !confirmReset) {
      setConfirmReset(true);
      return;
    }
    // Saving while the assist question is open keeps the goal and any minute typed, without an assist
    let final = events;
    if (picker?.step === 'assist') {
      const m = parseInt(minute, 10);
      final = events.map(e => (e.id === picker.eventId ? { ...e, minute: Number.isFinite(m) && m > 0 ? m : undefined } : e));
    }
    saveResult(roundIdx, match.id, final, level ? penaltyWinnerId : undefined);
    onClose();
  };

  const close = () => {
    if (changed && !window.confirm('Kiritilgan o\'zgarishlar saqlanmagan. Oyna yopilsinmi?')) return;
    onClose();
  };

  const ordered = [...events].map((e, i) => ({ e, i })).sort((x, y) => (y.e.minute ?? 0) - (x.e.minute ?? 0) || y.i - x.i).map(x => x.e);

  return (
    <Sheet open onClose={close} label="Natija kiritish">
      {/* Scoreboard with the main actions right under each team */}
      <div className="shrink-0 px-4 pt-3 pb-4 text-white" style={{ backgroundImage: 'repeating-linear-gradient(90deg, var(--color-pitch) 0 64px, var(--color-turf) 64px 128px)' }}>
        <div className="flex items-center justify-between">
          <span className="text-[14px] text-white/75">{roundName(roundIdx, teams.length)}</span>
          <CloseButton onClick={close} className="-mr-2 hover:bg-white/15" />
        </div>
        <div className="mt-1 grid grid-cols-[1fr_auto_1fr] items-start gap-2 text-center">
          {[home, away].map((t, idx) => (
            <div key={t.id} className={`flex min-w-0 flex-col items-center gap-1.5 ${idx === 1 ? 'order-3' : ''}`}>
              <Crest team={t} size={42} />
              <span className="w-full truncate text-[15px] font-bold leading-tight">{t.name}</span>
              <button
                type="button"
                onClick={() => setPicker({ step: 'scorer', teamId: t.id })}
                className={`mt-1 flex h-11 w-full max-w-[150px] items-center justify-center gap-1.5 rounded-xl text-[15px] font-bold transition-colors ${picker?.step === 'scorer' && picker.teamId === t.id ? 'bg-whistle text-ink' : 'bg-white text-ink hover:bg-whistle'}`}
              >
                <Plus size={18} strokeWidth={2.6} />Gol
              </button>
            </div>
          ))}
          <div className="order-2 flex items-center gap-2 pt-2 font-condensed tabular text-[56px] font-extrabold leading-none">
            {h}<span className="text-[34px] opacity-50">:</span>{a}
          </div>
        </div>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-5">
        {picker?.step === 'scorer' && (
          <section className="rounded-xl border-2 border-pitch bg-paper p-4">
            <p className="flex items-center gap-2 text-[15px] font-bold"><BallIcon />{teamOf(picker.teamId).name}: kim gol urdi?</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {teamOf(picker.teamId).players.map(p => <Chip key={p} onClick={() => addGoal(picker.teamId, p)}>{p}</Chip>)}
              <Chip muted onClick={() => addGoal(picker.teamId, '')}>Ismsiz qo'shish</Chip>
            </div>
            <button type="button" onClick={() => setPicker(null)} className="mt-3 text-[13px] font-semibold text-muted hover:text-ink">Bekor qilish</button>
          </section>
        )}

        {picker?.step === 'assist' && (
          <section className="rounded-xl border-2 border-pitch bg-paper p-4">
            <p className="text-[15px] font-bold">Gol yozildi. Pas kim berdi?</p>
            <p className="text-[13px] text-muted">Ixtiyoriy, o'tkazib yuborsa ham bo'ladi.</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {teamOf(picker.teamId).players.filter(p => p !== events.find(e => e.id === picker.eventId)?.player).map(p => (
                <Chip key={p} onClick={() => finishAssist(p)}>{p}</Chip>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2 text-[13px] font-semibold text-muted">
                Daqiqa
                <input inputMode="numeric" value={minute} onChange={e => setMinute(e.target.value.replace(/\D/g, '').slice(0, 3))} placeholder="—" className="h-10 w-16 rounded-lg border border-line bg-chalk px-2 text-center text-[15px] font-semibold text-ink outline-none focus:border-pitch" />
              </label>
              <Button variant="secondary" onClick={() => finishAssist()}>Passiz, tayyor</Button>
            </div>
          </section>
        )}

        {picker?.step === 'card' && (
          <section className="rounded-xl border-2 border-pitch bg-paper p-4">
            <div className="grid grid-cols-2 gap-2">
              {(['yellow', 'red'] as const).map(c => (
                <Chip key={c} active={picker.color === c} onClick={() => setPicker({ ...picker, color: c })}>
                  <span className="flex items-center justify-center gap-2"><CardChip color={c} />{c === 'yellow' ? 'Sariq' : 'Qizil'}</span>
                </Chip>
              ))}
              {[home, away].map(t => (
                <Chip key={t.id} active={picker.teamId === t.id} onClick={() => setPicker({ ...picker, teamId: t.id })}>
                  <span className="flex items-center justify-center gap-2 truncate"><Crest team={t} size={18} />{t.name}</span>
                </Chip>
              ))}
            </div>
            <p className="mt-3 text-[13px] font-semibold text-muted">Kimga berildi?</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {teamOf(picker.teamId).players.map(p => <Chip key={p} onClick={() => addCard(picker.teamId, picker.color, p)}>{p}</Chip>)}
            </div>
            <button type="button" onClick={() => setPicker(null)} className="mt-3 text-[13px] font-semibold text-muted hover:text-ink">Bekor qilish</button>
          </section>
        )}

        {!picker && (
          <button type="button" onClick={() => setPicker({ step: 'card', teamId: home.id, color: 'yellow' })} className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#b8c2b9] py-3 text-[14px] font-semibold hover:border-pitch hover:bg-paper">
            <CardChip color="yellow" /><CardChip color="red" />Kartochka berish
          </button>
        )}

        <div>
          <h3 className="mb-2 text-[14px] font-bold">O'yin voqealari</h3>
          {ordered.length === 0 ? (
            <p className="rounded-xl border border-dashed border-line px-4 py-4 text-center text-[14px] text-muted">
              Gol bo'lsa, jamoa ostidagi "+ Gol" tugmasini bosing. 0:0 bo'lsa, quyida penalti g'olibini tanlang.
            </p>
          ) : (
            <ul className="space-y-1.5">
              {ordered.map(e => (
                <li key={e.id} className="flex items-center gap-3 rounded-xl bg-paper px-3.5 py-2.5">
                  <span className="w-8 font-condensed tabular text-[15px] font-bold text-muted">{e.minute ? `${e.minute}'` : ''}</span>
                  <EventIcon type={e.type} />
                  <div className="min-w-0 flex-1 text-[14px]">
                    <p className="truncate font-medium">{e.player || 'Ismsiz'}</p>
                    <p className="truncate text-[12.5px] text-muted">{teamOf(e.teamId).name}, {EVENT_LABEL[e.type]}{e.assist ? `. Pas: ${e.assist}` : ''}</p>
                  </div>
                  <button type="button" onClick={() => { setEvents(prev => prev.filter(x => x.id !== e.id)); if (picker?.step === 'assist' && picker.eventId === e.id) setPicker(null); }} aria-label="Voqeani o'chirish" className="grid size-10 place-items-center rounded-lg text-muted hover:bg-chalk hover:text-card-red">
                    <Trash2 size={16} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {level && (
          <section className="rounded-xl bg-paper p-4">
            <p className="text-[14px] font-bold">Durang. Penaltida kim yutdi?</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {[home, away].map(t => (
                <Chip key={t.id} active={penaltyWinnerId === t.id} onClick={() => setPenaltyWinnerId(t.id)}>
                  <span className="flex items-center justify-center gap-2 truncate"><Crest team={t} size={18} />{t.name}</span>
                </Chip>
              ))}
            </div>
          </section>
        )}
      </div>

      <div className="pb-safe shrink-0 border-t border-line bg-chalk px-4 pt-3 pb-4 sm:px-5">
        {confirmReset ? (
          <div className="space-y-3">
            <p className="text-[14px]">G'olib o'zgaryapti. Keyingi bosqichlar o'chiriladi va yangi g'olib bilan qayta tuziladi.</p>
            <div className="flex gap-2">
              <Button variant="danger" className="flex-1" onClick={save}>Saqlash va qayta tuzish</Button>
              <Button variant="secondary" onClick={() => setConfirmReset(false)}><Undo2 />Ortga</Button>
            </div>
          </div>
        ) : (
          <>
            <p className="mb-2 text-center text-[13px] text-muted">
              {winner ? <>G'olib: <b className="text-ink">{teamOf(winner).name}</b>{level ? ' (penaltida)' : ''}</> : 'Durangda saqlash uchun penalti g\'olibini tanlang'}
            </p>
            <Button size="lg" className="w-full" disabled={!winner || (!!picker && picker.step !== 'assist')} onClick={save}>
              {match.status === 'finished' ? 'O\'zgarishlarni saqlash' : 'O\'yinni yakunlash'}
            </Button>
          </>
        )}
      </div>
    </Sheet>
  );
};
