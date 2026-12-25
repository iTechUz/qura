import React from 'react';
import { RotateCcw, ShieldCheck } from 'lucide-react';
import { useInView } from './fx';

const CARDS = [
  { mark: '16', title: '2 dan 16 tagacha jamoa', text: 'Toq sonda ham adolatli: o\'yinsiz o\'tish faqat birinchi bosqichda.', color: 'yellow' },
  { mark: 'P', title: 'Durang bo\'lsa, penalti', text: 'Penaltida kim yutganini belgilaysiz, keyingi bosqich g\'olib bilan tuziladi.', color: 'yellow' },
  { mark: <RotateCcw size={40} strokeWidth={2.6} />, title: 'Xato tuzatiladi', text: 'G\'olib almashsa, keyingi bosqichlar o\'zi qayta tuziladi.', color: 'yellow' },
  { mark: <ShieldCheck size={42} strokeWidth={2.4} />, title: 'Ma\'lumot sizda', text: 'Hammasi brauzeringizda. Zaxira nusxa va Excel fayli bir tugmada.', color: 'red' },
] as const;

// Fanned out like a referee holding the cards, dealt from one stack when the section appears
const FAN = [
  { r: -9, x: -1.5, y: 26 },
  { r: -3, x: -0.5, y: 6 },
  { r: 3, x: 0.5, y: 6 },
  { r: 9, x: 1.5, y: 26 },
];

const Whistle = () => (
  <svg viewBox="0 0 64 40" className="h-10 w-16" aria-hidden>
    <path d="M6 22a14 14 0 1 0 28 0V12h24v10H34" fill="#d9dde0" stroke="#17261D" strokeWidth="2.5" strokeLinejoin="round" />
    <circle cx="20" cy="22" r="5" fill="#17261D" />
    <path d="M40 12V8h10v4" fill="none" stroke="#17261D" strokeWidth="2.5" />
  </svg>
);

export const RefereeCards: React.FC = () => {
  const [ref, dealt] = useInView<HTMLDivElement>(0.3);
  // The fan only works side by side; smaller screens get a tidy grid with a slight tilt
  const [wide, setWide] = React.useState(() => window.matchMedia('(min-width: 1024px)').matches);
  React.useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const on = () => setWide(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return (
    <section className="relative overflow-hidden bg-[#0e1511] text-white">
      <div className="pointer-events-none absolute left-1/2 top-0 h-full w-[900px] -translate-x-1/2 bg-[radial-gradient(50%_60%_at_50%_45%,rgba(255,255,240,.1),transparent_70%)]" aria-hidden />
      <div ref={ref} className="relative mx-auto max-w-[1240px] px-6 py-24 sm:px-10 lg:py-32">
        <div className="flex flex-col items-center text-center">
          <Whistle />
          <h2 className="mt-5 max-w-[18ch] font-wide text-[36px] font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-[50px]">Hakam kabi aniq qoidalar</h2>
          <p className="mt-4 max-w-[34rem] text-[17px] text-white/65">Jadval o'zi tuziladi, bahs-munozaraga o'rin qolmaydi.</p>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-3 sm:gap-5 lg:mt-20 lg:flex lg:justify-center lg:gap-0">
          {CARDS.map((c, i) => {
            const f = FAN[i];
            const red = c.color === 'red';
            return (
              <article
                key={c.title}
                className={`group relative flex flex-col justify-between gap-6 rounded-[16px] p-4 sm:p-6 lg:aspect-[5/7] lg:rounded-[18px] shadow-[0_30px_50px_-20px_rgba(0,0,0,.7)] transition-all duration-700 ease-[cubic-bezier(.2,.8,.3,1)] lg:-mx-3 lg:w-[250px] lg:hover:z-10 lg:hover:!-translate-y-6 lg:hover:!rotate-0 ${red ? 'bg-card-red text-white' : 'bg-whistle text-ink'}`}
                style={{
                  transitionDelay: dealt ? `${i * 120}ms` : '0ms',
                  transform: !dealt ? 'translate(0, 60px) rotate(0deg) scale(.9)' : wide ? `translate(${f.x}rem, ${f.y}px) rotate(${f.r}deg)` : `rotate(${i % 2 ? 1.5 : -1.5}deg)`,
                  opacity: dealt ? 1 : 0,
                  backgroundImage: 'linear-gradient(155deg, rgba(255,255,255,.35), transparent 40%)',
                }}
              >
                <span className="font-condensed text-[44px] font-extrabold leading-none sm:text-[64px] [&_svg]:size-8 sm:[&_svg]:size-10">{c.mark}</span>
                <div>
                  <h3 className="text-[16px] font-extrabold leading-tight sm:text-[20px]">{c.title}</h3>
                  <p className={`mt-2 text-[13px] leading-snug sm:text-[14.5px] ${red ? 'text-white/85' : 'text-ink/75'}`}>{c.text}</p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
