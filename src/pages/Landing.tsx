import React from 'react';
import { Link } from 'react-router-dom';
import { MonitorPlay, Plus, RotateCcw } from 'lucide-react';
import { useTournamentStore } from '../store';
import { buildDemo } from '../lib/demo';
import { BracketView } from '../components/BracketView';
import { Crest } from '../components/Crest';
import { Poster } from '../components/Poster';
import { BallIcon, Button, CardChip } from '../components/ui';

const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Scales fixed-size content down to the width of its container */
const ScaleToFit: React.FC<{ width: number; height: number; max?: number; children: React.ReactNode; className?: string }> = ({ width, height, max = 1, children, className = '' }) => {
  const ref = React.useRef<HTMLDivElement>(null);
  const [scale, setScale] = React.useState(max);
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setScale(Math.min(max, el.clientWidth / width));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [width, max]);
  return (
    <div ref={ref} className={`min-w-0 overflow-hidden ${className}`}>
      <div style={{ width: width * scale, height: height * scale }}>
        <div className="origin-top-left" style={{ width, height, transform: `scale(${scale})` }}>{children}</div>
      </div>
    </div>
  );
};

const BRACKET_W = 758;
const BRACKET_H = 406;

const Logo: React.FC<{ light?: boolean }> = ({ light }) => (
  <span className="flex items-center gap-2.5">
    <span className={`relative size-[26px] rounded-full ${light ? 'bg-white' : 'bg-pitch'}`}>
      <span className={`absolute inset-[7px] rounded-full border-2 ${light ? 'border-pitch' : 'border-white'}`} />
    </span>
    <span className="font-wide text-[22px] font-extrabold tracking-[-0.02em]">EduCup</span>
  </span>
);

const MINUTES = [
  { minute: "0'", title: 'Jamoalar', text: 'Jamoa nomi, o\'yinchilar va sardorni kiritasiz. Sinab ko\'rish uchun tayyor namuna jamoalar bor.' },
  { minute: "10'", title: 'Qura', text: 'Jamoalar zaldagi katta ekranda bittalab tortiladi. Qanday chiqsa, jadvalga aynan shunday tushadi.' },
  { minute: "15'–80'", title: 'O\'yinlar', text: 'Gol, golli pas va kartochkani maydon chetida telefondan yozasiz. Hisob o\'zi chiqadi.' },
  { minute: "90'", title: 'Chempion', text: 'Jadval, to\'purarlar va kanal uchun rasm tayyor. Ota-onalar natijani shu kuni ko\'radi.' },
];

const FACTS = [
  ['2 dan 16 tagacha jamoa', 'Jamoalar soni toq bo\'lsa ham jadval adolatli tuziladi: o\'yinsiz o\'tish faqat birinchi bosqichda bo\'ladi.'],
  ['Durang bo\'lsa, penalti', 'Durangda penaltida kim yutganini belgilaysiz, keyingi bosqich g\'olib bilan tuziladi.'],
  ['Xato kiritilsa, tuzatiladi', 'Natijani keyin o\'zgartirish mumkin. G\'olib almashsa, keyingi bosqichlar o\'zi qayta tuziladi.'],
  ['Ma\'lumot sizda qoladi', 'Hammasi brauzeringizda saqlanadi. Zaxira nusxa va Excel uchun fayl bir tugmada olinadi.'],
];

const FAQ = [
  ['Pullikmi?', 'Yo\'q, EduCup bepul. Ro\'yxatdan o\'tish ham shart emas.'],
  ['Ma\'lumotlar qayerda saqlanadi?', 'Turnirni ochgan qurilmangiz brauzerida. Boshqa qurilmaga o\'tish uchun Telegram bo\'limidan zaxira nusxa olib, o\'sha yerda tiklaysiz.'],
  ['Telefonda ishlaydimi?', 'Ha. Natija kiritish aynan telefonda, maydon chetida turib ishlatishga mo\'ljallangan.'],
  ['Qurani zalda ko\'rsatsa bo\'ladimi?', 'Ha. "Ekranga chiqarish" proyektor yoki televizor uchun alohida oyna ochadi va boshqa oynada kiritilgan natijalarni o\'zi ko\'rsatib boradi.'],
];

/** Static picture of the result sheet, the way it looks on a phone at the pitch */
const PhoneMock: React.FC<{ demo: ReturnType<typeof buildDemo> }> = ({ demo }) => {
  const [a, b] = demo.teams;
  const events = [
    { min: "31'", icon: <BallIcon />, who: a.players[2], what: `${a.name}, gol. Pas: ${a.players[3]}` },
    { min: "24'", icon: <CardChip color="yellow" className="mx-[3px] !w-3 !h-4" />, who: b.players[1], what: `${b.name}, sariq kartochka` },
    { min: "9'", icon: <BallIcon />, who: a.players[0], what: `${a.name}, gol` },
  ];
  return (
    <div className="mx-auto w-[300px] rounded-[44px] bg-ink p-[10px] shadow-[0_40px_80px_-20px_rgba(23,38,29,.45)]">
      <div className="overflow-hidden rounded-[36px] bg-chalk">
        <div className="px-5 pt-5 pb-5 text-white" style={{ backgroundImage: 'repeating-linear-gradient(90deg, var(--color-pitch) 0 50px, var(--color-turf) 50px 100px)' }}>
          <p className="text-center text-[12px] text-white/75">Chorak final</p>
          <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center text-center">
            <div className="flex flex-col items-center gap-1.5 text-[13px] font-bold"><Crest team={a} size={38} />{a.name}</div>
            <div className="font-condensed tabular text-[46px] font-extrabold leading-none">2<span className="mx-1 text-[28px] opacity-50">:</span>0</div>
            <div className="flex flex-col items-center gap-1.5 text-[13px] font-bold"><Crest team={b} size={38} />{b.name}</div>
          </div>
        </div>
        <div className="space-y-2 px-4 py-4">
          <p className="text-[13px] font-bold">O'yin voqealari</p>
          {events.map(e => (
            <div key={e.min} className="flex items-center gap-2.5 rounded-xl bg-paper px-3 py-2.5">
              <span className="w-7 font-condensed text-[13px] font-bold text-muted">{e.min}</span>
              {e.icon}
              <div className="min-w-0">
                <p className="truncate text-[12.5px] font-medium">{e.who}</p>
                <p className="truncate text-[11px] text-muted">{e.what}</p>
              </div>
            </div>
          ))}
          <div className="grid grid-cols-3 gap-1.5 pt-1">
            {[['Gol', <BallIcon key="g" className="!size-4" />], ['Sariq', <CardChip key="y" color="yellow" />], ['Qizil', <CardChip key="r" color="red" />]].map(([label, icon]) => (
              <span key={label as string} className="flex items-center justify-center gap-1.5 rounded-lg border border-dashed border-[#b8c2b9] py-2.5 text-[12px] font-semibold">{icon}{label}</span>
            ))}
          </div>
          <div className="pt-2 pb-1">
            <span className="block rounded-xl bg-pitch py-3 text-center text-[14px] font-bold text-white">Natijani saqlash</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export const Landing: React.FC = () => {
  const hasTournament = useTournamentStore(s => !!s.tournament);
  const demo = React.useMemo(buildDemo, []);
  const last = demo.frames.length - 1;
  const [frame, setFrame] = React.useState(() => (reducedMotion() ? last : 0));
  const [run, setRun] = React.useState(0);

  // The page's one orchestrated moment: the demo tournament plays itself out in the hero
  React.useEffect(() => {
    if (reducedMotion()) return;
    setFrame(0);
    let i = 0;
    let timer: number;
    const step = () => {
      i++;
      setFrame(i);
      if (i < last) timer = window.setTimeout(step, 850);
    };
    timer = window.setTimeout(step, 900);
    return () => window.clearTimeout(timer);
  }, [last, run]);

  const finalRounds = demo.frames[last];
  const finalMatch = finalRounds[finalRounds.length - 1].matches[0];
  const champion = demo.teams.find(t => t.id === finalMatch.winnerTeamId);
  const cta = hasTournament ? 'Turnirni davom ettirish' : 'Turnir yaratish';

  return (
    <div className="bg-chalk text-ink">
      {/* Hero */}
      <section className="pitch-stripes relative overflow-hidden text-white">
        <div className="pointer-events-none absolute inset-3 rounded-2xl border-2 border-white/25 sm:inset-5" />
        <div className="pointer-events-none absolute left-1/2 top-[58%] hidden size-[260px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white/10 lg:block" />
        <div className="relative mx-auto max-w-[1240px] px-6 sm:px-10">
          <nav className="flex items-center justify-between py-7 sm:py-9" aria-label="Sahifa menyusi">
            <Logo light />
            <div className="flex items-center gap-2 sm:gap-6">
              <a href="#qanday" className="hidden text-[15px] font-medium text-white/80 hover:text-white sm:block" onClick={e => { e.preventDefault(); document.getElementById('qanday')?.scrollIntoView({ behavior: 'smooth' }); }}>Qanday ishlaydi</a>
              <a href="#savollar" className="hidden text-[15px] font-medium text-white/80 hover:text-white sm:block" onClick={e => { e.preventDefault(); document.getElementById('savollar')?.scrollIntoView({ behavior: 'smooth' }); }}>Savollar</a>
              <Link to="/turnir"><Button variant="onDark">{hasTournament ? 'Turnirga kirish' : 'Ilovani ochish'}</Button></Link>
            </div>
          </nav>

          <div className="grid grid-cols-1 items-center gap-12 pt-6 pb-20 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:pt-10 lg:pb-28">
            <div>
              <h1 className="font-wide text-[40px] font-extrabold leading-[0.94] tracking-[-0.035em] min-[420px]:text-[46px] sm:text-[66px] lg:text-[58px] xl:text-[68px]">
                Hushtakdan chempiongacha
              </h1>
              <p className="mt-7 max-w-[34rem] text-[18px] leading-relaxed text-white/80">
                O'quv markazingizdagi futbol turnirini bitta telefondan boshqaring: qura tashlang, natijani maydon chetida yozing va kanalga tayyor rasm yuboring.
              </p>
              <div className="mt-9 flex flex-wrap items-center gap-3">
                <Link to="/turnir"><Button variant="whistle" size="lg">{cta}</Button></Link>
                <span className="text-[14px] text-white/65">Bepul, ro'yxatdan o'tmasdan</span>
              </div>
            </div>

            <div className="min-w-0">
              <ScaleToFit width={BRACKET_W} height={BRACKET_H} className="w-full">
                <BracketView rounds={demo.frames[frame]} teams={demo.teams} />
              </ScaleToFit>
              <div className="mt-5 flex min-h-10 items-center justify-between gap-4 text-[14px] text-white/70">
                <span aria-live="polite">
                  {frame < last ? `${frame} / ${last} o'yin o'ynaldi` : <>Chempion: <b className="text-white">{champion?.name}</b></>}
                </span>
                {frame === last && !reducedMotion() && (
                  <button onClick={() => setRun(r => r + 1)} className="flex items-center gap-1.5 rounded-lg px-3 py-2 font-semibold text-white/80 hover:bg-white/10 hover:text-white">
                    <RotateCcw size={15} />Qaytadan o'ynatish
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Match day, minute by minute */}
      <section id="qanday" className="mx-auto max-w-[1240px] scroll-mt-6 px-6 py-24 sm:px-10 lg:py-32">
        <h2 className="max-w-[24ch] font-wide text-[38px] font-extrabold leading-[1] tracking-[-0.03em] sm:text-[52px]">Turnir kuni, daqiqama-daqiqa</h2>
        <ol className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0">
          {MINUTES.map((m, i) => (
            <li key={m.minute} className={`relative lg:pr-8 ${i > 0 ? 'lg:border-l lg:border-line lg:pl-8' : ''}`}>
              <p className="font-condensed tabular text-[56px] font-extrabold leading-none text-pitch">{m.minute}</p>
              <h3 className="mt-4 text-[19px] font-bold">{m.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">{m.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Result entry */}
      <section className="border-y border-line bg-paper">
        <div className="mx-auto grid max-w-[1240px] items-center gap-14 px-6 py-24 sm:px-10 lg:grid-cols-2 lg:py-28">
          <div className="order-2 lg:order-1"><PhoneMock demo={demo} /></div>
          <div className="order-1 lg:order-2">
            <h2 className="font-wide text-[36px] font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-[46px]">Natija maydon chetida yoziladi</h2>
            <p className="mt-5 max-w-[34rem] text-[17px] leading-relaxed text-muted">
              Daftar ham, Excel ham kerak emas. Gol bo'ldimi, kimni bosasiz, pas berganni belgilaysiz. Hisob gollardan o'zi chiqadi, to'purarlar jadvali darhol yangilanadi.
            </p>
            <ul className="mt-8 space-y-4 text-[16px]">
              <li className="flex gap-3"><BallIcon className="mt-0.5 text-pitch" /><span><b>Gol va golli pas</b>, daqiqasi bilan</span></li>
              <li className="flex gap-3"><CardChip color="yellow" className="mt-1 !w-3 !h-4" /><span><b>Sariq va qizil kartochka</b>, intizom statistikasi uchun</span></li>
              <li className="flex gap-3"><span className="mt-1 grid size-[18px] shrink-0 place-items-center rounded-full bg-whistle text-[11px] font-bold">P</span><span><b>Penalti</b>, durang bo'lsa g'olibni tanlaysiz</span></li>
            </ul>
          </div>
        </div>
      </section>

      {/* Telegram image */}
      <section className="mx-auto grid max-w-[1240px] items-center gap-14 px-6 py-24 sm:px-10 lg:grid-cols-2 lg:py-32">
        <div>
          <h2 className="font-wide text-[36px] font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-[46px]">Kanal uchun rasm o'zi tayyorlanadi</h2>
          <p className="mt-5 max-w-[34rem] text-[17px] leading-relaxed text-muted">
            Har bir o'yin, bosqich yoki chempion uchun post va story o'lchamidagi rasm. Telefonda bir bosishda Telegramga ulashasiz, ota-onalar va o'quvchilar natijani shu zahoti ko'radi.
          </p>
          <p className="mt-5 max-w-[34rem] text-[17px] leading-relaxed text-muted">
            Rasm o'rniga matn kerak bo'lsa, natijalar e'loni ham tayyor turadi: nusxa olasiz va guruhga joylaysiz.
          </p>
        </div>
        <div className="flex justify-center lg:justify-end">
          <div className="relative">
            <div className="absolute -inset-x-10 top-10 bottom-10 -z-0 rounded-[40px] bg-whistle/35" aria-hidden />
            <div className="relative overflow-hidden rounded-[22px] shadow-[0_30px_60px_-20px_rgba(23,38,29,.5)]" style={{ width: 270, height: 480 }}>
              <div style={{ transform: 'scale(0.5)', transformOrigin: 'top left' }}>
                <Poster kind="match" format="story" tournament={demo.tournament} teams={demo.teams} rounds={finalRounds} match={{ match: finalMatch, roundIdx: finalRounds.length - 1 }} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Projector */}
      <section className="bg-ink text-white">
        <div className="mx-auto grid max-w-[1240px] items-center gap-12 px-6 py-24 sm:px-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:py-28">
          <div>
            <MonitorPlay className="text-whistle" size={30} />
            <h2 className="mt-5 font-wide text-[36px] font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-[46px]">Zalda katta ekranga chiqaring</h2>
            <p className="mt-5 text-[17px] leading-relaxed text-white/70">
              Qura marosimi va turnir jadvali proyektor yoki televizor uchun alohida ko'rinishda. Telefonda natija kiritilishi bilan ekrandagi jadval ham yangilanadi.
            </p>
          </div>
          <div className="min-w-0 rounded-2xl border-[10px] border-[#0d1611] bg-turf p-5 shadow-[0_30px_60px_-20px_rgba(0,0,0,.6)] sm:p-7">
            <ScaleToFit width={BRACKET_W} height={BRACKET_H} className="w-full">
              <BracketView rounds={finalRounds} teams={demo.teams} tone="screen" />
            </ScaleToFit>
          </div>
        </div>
      </section>

      {/* Details */}
      <section className="mx-auto max-w-[1240px] px-6 py-24 sm:px-10 lg:py-32">
        <h2 className="max-w-[20ch] font-wide text-[36px] font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-[46px]">Adolatli jadval, tushunarli qoidalar</h2>
        <dl className="mt-12 grid gap-x-12 gap-y-9 md:grid-cols-2">
          {FACTS.map(([title, text]) => (
            <div key={title} className="border-t-2 border-ink pt-5">
              <dt className="text-[19px] font-bold">{title}</dt>
              <dd className="mt-2 max-w-[46ch] text-[15px] leading-relaxed text-muted">{text}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* FAQ */}
      <section id="savollar" className="scroll-mt-6 border-t border-line bg-paper">
        <div className="mx-auto grid max-w-[1240px] gap-10 px-6 py-24 sm:px-10 lg:grid-cols-[0.8fr_1.2fr] lg:py-28">
          <h2 className="font-wide text-[36px] font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-[46px]">Ko'p beriladigan savollar</h2>
          <div className="divide-y divide-line border-y border-line">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[17px] font-bold [&::-webkit-details-marker]:hidden">
                  {q}
                  <Plus size={20} className="shrink-0 text-muted transition-transform group-open:rotate-45" />
                </summary>
                <p className="mt-3 max-w-[60ch] text-[15px] leading-relaxed text-muted">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Closing call */}
      <section className="bg-whistle">
        <div className="mx-auto flex max-w-[1240px] flex-col items-start gap-8 px-6 py-20 sm:px-10 lg:flex-row lg:items-end lg:justify-between lg:py-24">
          <h2 className="max-w-[14ch] font-wide text-[44px] font-extrabold leading-[0.95] tracking-[-0.035em] sm:text-[64px]">Birinchi hushtak sizdan</h2>
          <div className="flex flex-col items-start gap-3">
            <Link to="/turnir"><Button size="lg" className="!bg-ink !border-ink hover:!bg-black">{cta}</Button></Link>
            <span className="text-[14px] text-ink/70">Bir necha daqiqada birinchi qura tayyor bo'ladi</span>
          </div>
        </div>
      </section>

      <footer className="bg-ink text-white/60">
        <div className="mx-auto flex max-w-[1240px] flex-col gap-3 px-6 py-8 text-[14px] sm:flex-row sm:items-center sm:justify-between sm:px-10">
          <span className="text-white"><Logo light /></span>
          <span>O'quv markazlari uchun futbol turnirlari</span>
        </div>
      </footer>
    </div>
  );
};
