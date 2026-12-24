import React from 'react';
import * as htmlToImage from 'html-to-image';
import { Check, Copy, Download, Send, Upload } from 'lucide-react';
import { useTournamentStore } from '../store';
import { championId as getChampion, normaliseState, roundName, score } from '../lib/tournament';
import { downloadBlob, exportBackup, exportMatchesCsv, exportPlayersCsv, formatChampionMessage, formatRoundMessage, formatTeamsMessage, telegramShareUrl } from '../lib/share';
import { Poster, POSTER_SIZE, PosterFormat, PosterKind } from '../components/Poster';
import { Button, PageHeader, Panel } from '../components/ui';

const Segmented = <T extends string>({ value, onChange, options, label }: { value: T; onChange: (v: T) => void; options: { value: T; label: string; disabled?: boolean }[]; label: string }) => (
  <div className="flex rounded-lg border border-line bg-paper p-1" role="radiogroup" aria-label={label}>
    {options.map(o => (
      <button
        key={o.value}
        role="radio"
        aria-checked={value === o.value}
        disabled={o.disabled}
        onClick={() => onChange(o.value)}
        className={`flex-1 whitespace-nowrap rounded-md px-3 py-2 text-[14px] font-semibold disabled:opacity-40 ${value === o.value ? 'bg-ink text-white' : 'text-muted hover:text-ink'}`}
      >
        {o.label}
      </button>
    ))}
  </div>
);

const selectClass = 'h-11 w-full rounded-lg border border-line bg-paper px-3 text-[14px] font-medium outline-none focus:border-pitch';

export const Share: React.FC = () => {
  const state = useTournamentStore();
  const { tournament, teams, rounds, importTournamentData } = state;
  const champion = getChampion(state);
  const teamName = (id?: string | null) => teams.find(t => t.id === id)?.name ?? '';

  const finishedMatches = rounds.flatMap((r, roundIdx) => r.matches.filter(m => m.status === 'finished' && m.awayTeamId).map(match => ({ match, roundIdx })));
  const roundsWithResults = rounds.map((r, i) => ({ r, i })).filter(({ r }) => r.matches.some(m => m.status === 'finished'));

  const [kind, setKind] = React.useState<PosterKind>(champion ? 'champion' : finishedMatches.length ? 'match' : 'round');
  const [format, setFormat] = React.useState<PosterFormat>('post');
  const [matchId, setMatchId] = React.useState(finishedMatches[finishedMatches.length - 1]?.match.id ?? '');
  const [posterRound, setPosterRound] = React.useState(roundsWithResults[roundsWithResults.length - 1]?.i ?? 0);
  const [busy, setBusy] = React.useState(false);
  const [message, setMessage] = React.useState<string>('');
  const [textKind, setTextKind] = React.useState<'teams' | 'round' | 'champion'>(champion ? 'champion' : rounds.length ? 'round' : 'teams');
  const [textRound, setTextRound] = React.useState(Math.max(0, rounds.length - 1));
  const [copied, setCopied] = React.useState(false);
  const captureRef = React.useRef<HTMLDivElement>(null);
  const fileRef = React.useRef<HTMLInputElement>(null);

  if (!tournament) return null;

  const selectedMatch = finishedMatches.find(x => x.match.id === matchId) ?? finishedMatches[finishedMatches.length - 1];
  const canPoster = kind === 'champion' ? !!champion : kind === 'match' ? !!selectedMatch : roundsWithResults.length > 0;
  const posterProps = { kind, format, tournament, teams, rounds, match: selectedMatch, roundIdx: posterRound, championId: champion };
  const { w, h } = POSTER_SIZE[format];
  const previewScale = Math.min(1, 340 / w);

  const fileName = () => {
    const base = kind === 'champion' ? 'chempion' : kind === 'round' ? roundName(posterRound, teams.length) : `${teamName(selectedMatch?.match.homeTeamId)}-${teamName(selectedMatch?.match.awayTeamId)}`;
    return `${base}.png`.replace(/[^\p{L}\p{N}.-]+/gu, '_');
  };

  const renderImage = async (): Promise<Blob | null> => {
    const node = captureRef.current?.firstElementChild?.firstElementChild as HTMLElement | null;
    if (!node) return null;
    return htmlToImage.toBlob(node, { pixelRatio: 2, cacheBust: true });
  };

  const run = async (share: boolean) => {
    setBusy(true);
    setMessage('');
    try {
      const blob = await renderImage();
      if (!blob) throw new Error('empty');
      const file = new File([blob], fileName(), { type: 'image/png' });
      if (share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file] });
      } else {
        downloadBlob(blob, file.name);
        if (share) setMessage('Bu brauzer to\'g\'ridan-to\'g\'ri ulashishni qo\'llamaydi, rasm yuklab olindi. Uni Telegramga yuboring.');
      }
    } catch (e) {
      if ((e as Error)?.name !== 'AbortError') setMessage('Rasmni tayyorlab bo\'lmadi. Sahifani yangilab, qayta urinib ko\'ring.');
    } finally {
      setBusy(false);
    }
  };

  const text = textKind === 'teams'
    ? formatTeamsMessage(tournament, teams)
    : textKind === 'round'
      ? (rounds[textRound] ? formatRoundMessage(tournament, rounds[textRound], teams) : '')
      : formatChampionMessage(state);

  const copy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const restore = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        // Validate before asking, so a wrong file never offers to replace the tournament
        const data = normaliseState(JSON.parse(String(reader.result)));
        if (!window.confirm('Hozirgi turnir zaxiradagi ma\'lumot bilan almashtiriladi. Davom etilsinmi?')) return;
        importTournamentData(data);
        window.alert('Zaxira tiklandi.');
      } catch (e) {
        window.alert(`Faylni o'qib bo'lmadi. ${(e as Error).message || 'Bu EduCup zaxira fayli emas.'}`);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="mx-auto max-w-[1180px] space-y-8">
      <PageHeader title="Telegram" description="Natijalarni rasm yoki matn ko'rinishida kanal va guruhlarga yuboring." />

      <Panel className="grid gap-6 p-5 lg:grid-cols-[1fr_auto]">
        <div className="space-y-5 min-w-0">
          <div>
            <h2 className="text-[17px] font-bold">Rasm</h2>
            <p className="text-[14px] text-muted">Post kanal uchun, story esa telefon ekrani bo'yi.</p>
          </div>
          <Segmented
            label="Rasm turi"
            value={kind}
            onChange={setKind}
            options={[
              { value: 'match', label: 'O\'yin', disabled: finishedMatches.length === 0 },
              { value: 'round', label: 'Bosqich', disabled: roundsWithResults.length === 0 },
              { value: 'champion', label: 'Chempion', disabled: !champion },
            ]}
          />
          {kind === 'match' && finishedMatches.length > 0 && (
            <select aria-label="O'yin" className={selectClass} value={selectedMatch?.match.id} onChange={e => setMatchId(e.target.value)}>
              {finishedMatches.map(({ match, roundIdx }) => {
                const [hs, as] = score(match);
                return <option key={match.id} value={match.id}>{roundName(roundIdx, teams.length)}: {teamName(match.homeTeamId)} {hs}:{as} {teamName(match.awayTeamId)}</option>;
              })}
            </select>
          )}
          {kind === 'round' && roundsWithResults.length > 0 && (
            <select aria-label="Bosqich" className={selectClass} value={posterRound} onChange={e => setPosterRound(Number(e.target.value))}>
              {roundsWithResults.map(({ i }) => <option key={i} value={i}>{roundName(i, teams.length)}</option>)}
            </select>
          )}
          <Segmented label="O'lcham" value={format} onChange={setFormat} options={[{ value: 'post', label: 'Post 4:5' }, { value: 'story', label: 'Story 9:16' }]} />
          {!canPoster && <p className="text-[14px] text-muted">Rasm uchun avval kamida bitta o'yin natijasini kiriting.</p>}
          <div className="flex flex-wrap gap-2.5">
            <Button size="lg" disabled={!canPoster || busy} onClick={() => run(true)}><Send />Ulashish</Button>
            <Button size="lg" variant="secondary" disabled={!canPoster || busy} onClick={() => run(false)}><Download />Yuklab olish</Button>
          </div>
          {busy && <p className="text-[14px] text-muted" role="status">Rasm tayyorlanmoqda…</p>}
          {message && <p className="text-[14px] text-muted" role="status">{message}</p>}
        </div>

        {canPoster && (
          <div className="justify-self-center overflow-hidden rounded-xl shadow-[0_12px_30px_rgba(23,38,29,.25)]" style={{ width: w * previewScale, height: h * previewScale }}>
            <div style={{ transform: `scale(${previewScale})`, transformOrigin: 'top left' }}>
              <Poster {...posterProps} />
            </div>
          </div>
        )}
        {/* Full-size copy used for the image file */}
        {canPoster && (
          <div ref={captureRef} aria-hidden className="pointer-events-none fixed left-[-10000px] top-0">
            <Poster {...posterProps} />
          </div>
        )}
      </Panel>

      <Panel className="space-y-4 p-5">
        <div>
          <h2 className="text-[17px] font-bold">Matnli e'lon</h2>
          <p className="text-[14px] text-muted">Nusxa olib guruhga joylang yoki to'g'ridan-to'g'ri Telegramda oching.</p>
        </div>
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <Segmented
            label="E'lon turi"
            value={textKind}
            onChange={setTextKind}
            options={[
              { value: 'teams', label: 'Ishtirokchilar', disabled: teams.length === 0 },
              { value: 'round', label: 'Bosqich natijalari', disabled: rounds.length === 0 },
              { value: 'champion', label: 'Chempion', disabled: !champion },
            ]}
          />
          {textKind === 'round' && rounds.length > 0 && (
            <select aria-label="Bosqich" className={`${selectClass} sm:max-w-[220px]`} value={textRound} onChange={e => setTextRound(Number(e.target.value))}>
              {rounds.map((_, i) => <option key={i} value={i}>{roundName(i, teams.length)}</option>)}
            </select>
          )}
        </div>
        {text ? (
          <pre className="max-h-[360px] overflow-auto whitespace-pre-wrap rounded-xl bg-chalk p-4 font-sans text-[14px] leading-relaxed">{text}</pre>
        ) : (
          <p className="rounded-xl bg-chalk p-4 text-[14px] text-muted">Bu e'lon uchun hali ma'lumot yo'q.</p>
        )}
        <div className="flex flex-wrap gap-2.5">
          <Button variant="secondary" disabled={!text} onClick={copy}>{copied ? <Check /> : <Copy />}{copied ? 'Nusxa olindi' : 'Nusxa olish'}</Button>
          <a href={text ? telegramShareUrl(text) : undefined} target="_blank" rel="noreferrer" aria-disabled={!text}>
            <Button disabled={!text}><Send />Telegramda ochish</Button>
          </a>
        </div>
      </Panel>

      <Panel className="space-y-4 p-5">
        <div>
          <h2 className="text-[17px] font-bold">Zaxira nusxa va fayllar</h2>
          <p className="text-[14px] text-muted">
            Ma'lumotlar faqat shu brauzerda saqlanadi. Boshqa qurilmaga o'tish yoki xavfsiz saqlash uchun zaxira nusxa oling.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Button onClick={() => exportBackup({ tournament, teams, rounds })}><Download />Zaxira nusxa olish</Button>
          <Button variant="secondary" onClick={() => fileRef.current?.click()}><Upload />Zaxiradan tiklash</Button>
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) restore(f); e.target.value = ''; }} />
          <Button variant="secondary" disabled={rounds.length === 0} onClick={() => exportMatchesCsv(tournament, teams, rounds)}>O'yinlar (Excel uchun CSV)</Button>
          <Button variant="secondary" disabled={teams.length === 0} onClick={() => exportPlayersCsv(tournament, teams, rounds)}>O'yinchilar (Excel uchun CSV)</Button>
        </div>
      </Panel>
    </div>
  );
};
