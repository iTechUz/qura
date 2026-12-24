import React from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Trash2 } from 'lucide-react';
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

interface Draft {
  type: EventType;
  teamId: string;
  player: string;
  assist: string;
  minute: string;
}

const Chip: React.FC<{ active: boolean; onClick: () => void; children: React.ReactNode }> = ({ active, onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className={`rounded-lg border px-3 py-2 text-[14px] font-medium transition-colors ${active ? 'border-pitch bg-pitch text-white' : 'border-line bg-paper hover:border-muted/50'}`}
  >
    {children}
  </button>
);

export const MatchSheet: React.FC<Props> = ({ match, roundIdx, onClose }) => {
  const { teams, rounds, saveResult } = useTournamentStore();
  const home = teams.find(t => t.id === match.homeTeamId)!;
  const away = teams.find(t => t.id === match.awayTeamId)!;
  const [events, setEvents] = React.useState<MatchEvent[]>(match.events);
  const [penaltyWinnerId, setPenaltyWinnerId] = React.useState<string | undefined>(match.penaltyWinnerId);
  const [draft, setDraft] = React.useState<Draft | null>(null);
  const [confirmReset, setConfirmReset] = React.useState(false);

  const goals = (id: string) => events.filter(e => e.type === 'goal' && e.teamId === id).length;
  const h = goals(home.id);
  const a = goals(away.id);
  const level = h === a;
  const winner = decideWinner({ ...match, events, penaltyWinnerId: level ? penaltyWinnerId : undefined });
  const laterRounds = rounds.length - 1 > roundIdx;
  const winnerChanges = match.status === 'finished' && laterRounds && match.winnerTeamId !== winner;
  const teamOf = (id: string): Team => (id === home.id ? home : away);

  const startDraft = (type: EventType) => setDraft({ type, teamId: draft?.teamId ?? home.id, player: '', assist: '', minute: '' });

  const addEvent = () => {
    if (!draft) return;
    const minute = parseInt(draft.minute, 10);
    setEvents(prev => [...prev, {
      id: uuidv4(),
      type: draft.type,
      teamId: draft.teamId,
      player: draft.player,
      assist: draft.type === 'goal' && draft.assist ? draft.assist : undefined,
      minute: Number.isFinite(minute) && minute > 0 ? minute : undefined,
    }]);
    setDraft(null);
  };

  const save = () => {
    if (!winner) return;
    if (winnerChanges && !confirmReset) {
      setConfirmReset(true);
      return;
    }
    saveResult(roundIdx, match.id, events, level ? penaltyWinnerId : undefined);
    onClose();
  };

  // Newest first; events with a minute are ordered by it
  const ordered = [...events].map((e, i) => ({ e, i })).sort((x, y) => (y.e.minute ?? 0) - (x.e.minute ?? 0) || y.i - x.i).map(x => x.e);
  const draftTeam = draft ? teamOf(draft.teamId) : null;
  const cardNeedsPlayer = draft && draft.type !== 'goal' && !draft.player;

  return (
    <Sheet open onClose={onClose} label="Natija kiritish">
      <div className="pitch-stripes shrink-0 px-5 pt-3 pb-6 text-white" style={{ backgroundSize: 'auto', backgroundImage: 'repeating-linear-gradient(90deg, var(--color-pitch) 0 64px, var(--color-turf) 64px 128px)' }}>
        <div className="flex items-center justify-between">
          <span className="text-[14px] text-white/75">{roundName(roundIdx, teams.length)}</span>
          <CloseButton onClick={onClose} className="-mr-2 hover:bg-white/15" />
        </div>
        <div className="mt-2 grid grid-cols-[1fr_auto_1fr] items-center text-center">
          {[home, away].map((t, idx) => (
            <div key={t.id} className={`flex flex-col items-center gap-2 ${idx === 1 ? 'order-3' : ''}`}>
              <Crest team={t} size={48} />
              <span className="text-[15px] font-bold leading-tight">{t.name}</span>
            </div>
          ))}
          <div className="order-2 flex items-center gap-3 px-3 font-condensed tabular text-[58px] font-extrabold leading-none">
            {h}<span className="text-[36px] opacity-50">:</span>{a}
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-5 space-y-3">
        <div className="flex items-baseline justify-between">
          <h3 className="text-[15px] font-bold">O'yin voqealari</h3>
          <span className="text-[13px] text-muted">Hisob gollardan hisoblanadi</span>
        </div>

        {ordered.length === 0 && !draft && (
          <p className="rounded-xl border border-dashed border-line px-4 py-5 text-center text-[14px] text-muted">
            Hali voqea yo'q. 0:0 bo'lsa, penalti g'olibini tanlab saqlang.
          </p>
        )}

        {ordered.map(e => (
          <div key={e.id} className="flex items-center gap-3 rounded-xl bg-paper px-3.5 py-3">
            <span className="w-8 font-condensed tabular text-[15px] font-bold text-muted">{e.minute ? `${e.minute}'` : ''}</span>
            <EventIcon type={e.type} />
            <div className="min-w-0 flex-1 text-[14px]">
              <p className="truncate font-medium">{e.player || 'Muallif ko\'rsatilmagan'}</p>
              <p className="truncate text-[12.5px] text-muted">
                {teamOf(e.teamId).name}, {EVENT_LABEL[e.type]}{e.assist ? `. Pas: ${e.assist}` : ''}
              </p>
            </div>
            <button type="button" onClick={() => setEvents(prev => prev.filter(x => x.id !== e.id))} aria-label="Voqeani o'chirish" className="grid size-9 place-items-center rounded-lg text-muted hover:bg-chalk hover:text-card-red">
              <Trash2 size={16} />
            </button>
          </div>
        ))}

        {draft && draftTeam ? (
          <div className="space-y-4 rounded-xl border border-pitch/40 bg-paper p-4">
            <div className="flex items-center gap-2 text-[15px] font-bold">
              <EventIcon type={draft.type} />
              {draft.type === 'goal' ? 'Gol qo\'shish' : draft.type === 'yellow' ? 'Sariq kartochka' : 'Qizil kartochka'}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {[home, away].map(t => (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={draft.teamId === t.id}
                  onClick={() => setDraft({ ...draft, teamId: t.id, player: '', assist: '' })}
                  className={`flex items-center gap-2 rounded-lg border px-3 py-2.5 text-[14px] font-semibold ${draft.teamId === t.id ? 'border-pitch bg-chalk shadow-[inset_0_0_0_1px_var(--color-pitch)]' : 'border-line'}`}
                >
                  <Crest team={t} size={20} />
                  <span className="truncate">{t.name}</span>
                </button>
              ))}
            </div>
            <div>
              <p className="mb-2 text-[13px] font-semibold text-muted">{draft.type === 'goal' ? 'Kim urdi?' : 'Kimga?'}</p>
              <div className="flex flex-wrap gap-1.5">
                {draftTeam.players.map(p => (
                  <Chip key={p} active={draft.player === p} onClick={() => setDraft({ ...draft, player: p, assist: draft.assist === p ? '' : draft.assist })}>{p}</Chip>
                ))}
                {draft.type === 'goal' && <Chip active={draft.player === ''} onClick={() => setDraft({ ...draft, player: '' })}>Ko'rsatmaslik</Chip>}
              </div>
            </div>
            {draft.type === 'goal' && (
              <div>
                <p className="mb-2 text-[13px] font-semibold text-muted">Golli pas (ixtiyoriy)</p>
                <div className="flex flex-wrap gap-1.5">
                  <Chip active={draft.assist === ''} onClick={() => setDraft({ ...draft, assist: '' })}>Yo'q</Chip>
                  {draftTeam.players.filter(p => p !== draft.player).map(p => (
                    <Chip key={p} active={draft.assist === p} onClick={() => setDraft({ ...draft, assist: p })}>{p}</Chip>
                  ))}
                </div>
              </div>
            )}
            <label className="flex items-center gap-3 text-[13px] font-semibold text-muted">
              Daqiqa (ixtiyoriy)
              <input
                inputMode="numeric"
                value={draft.minute}
                onChange={e => setDraft({ ...draft, minute: e.target.value.replace(/\D/g, '').slice(0, 3) })}
                className="h-10 w-20 rounded-lg border border-line bg-chalk px-3 text-[15px] font-semibold text-ink outline-none focus:border-pitch"
              />
            </label>
            <div className="flex gap-2">
              <Button onClick={addEvent} disabled={!!cardNeedsPlayer} className="flex-1">Qo'shish</Button>
              <Button variant="secondary" onClick={() => setDraft(null)}>Bekor qilish</Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            {(['goal', 'yellow', 'red'] as EventType[]).map(type => (
              <button key={type} type="button" onClick={() => startDraft(type)} className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-[#b8c2b9] py-3.5 text-[14px] font-semibold hover:border-pitch hover:bg-paper">
                <EventIcon type={type} />
                {type === 'goal' ? 'Gol' : type === 'yellow' ? 'Sariq' : 'Qizil'}
              </button>
            ))}
          </div>
        )}

        {level && (
          <div className="rounded-xl bg-paper p-4">
            <p className="text-[14px] font-bold">Durang. Penaltida kim yutdi?</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {[home, away].map(t => (
                <Chip key={t.id} active={penaltyWinnerId === t.id} onClick={() => setPenaltyWinnerId(t.id)}>
                  <span className="flex items-center justify-center gap-2"><Crest team={t} size={18} />{t.name}</span>
                </Chip>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="shrink-0 border-t border-line bg-chalk px-5 pt-3 pb-5 pb-safe">
        {confirmReset ? (
          <div className="space-y-3">
            <p className="text-[14px]">
              G'olib o'zgaryapti. Keyingi bosqichlar o'chiriladi va yangi g'olib bilan qayta tuziladi.
            </p>
            <div className="flex gap-2">
              <Button variant="danger" className="flex-1" onClick={save}>Saqlash va qayta tuzish</Button>
              <Button variant="secondary" onClick={() => setConfirmReset(false)}>Ortga</Button>
            </div>
          </div>
        ) : (
          <>
            {!winner && <p className="mb-2 text-center text-[13px] text-muted">Saqlash uchun penalti g'olibini tanlang</p>}
            <Button size="lg" className="w-full" disabled={!winner || !!draft} onClick={save}>
              Natijani saqlash
            </Button>
          </>
        )}
      </div>
    </Sheet>
  );
};
