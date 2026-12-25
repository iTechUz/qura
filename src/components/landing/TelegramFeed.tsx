import React from 'react';
import { Eye } from 'lucide-react';
import { DemoTournament } from '../../lib/demo';
import { formatRoundMessage } from '../../lib/share';
import { Poster } from '../Poster';
import { Ball, useInView } from './fx';

// Small football doodles for the chat wallpaper
const WALLPAPER = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" fill="none" stroke="#5b7f4a" stroke-width="1.6" opacity=".35"><circle cx="22" cy="24" r="10"/><path d="M22 18l5 4-2 6h-6l-2-6z"/><path d="M78 30h18v12H78zM87 30v12"/><path d="M40 86c8-10 22-10 30 0M55 76v-6"/><rect x="92" y="84" width="9" height="13" rx="1.5"/></svg>',
)}")`;

const Reactions: React.FC<{ items: [string, number][] }> = ({ items }) => (
  <div className="mt-2 flex flex-wrap gap-1.5">
    {items.map(([e, n]) => (
      <span key={e} className="rounded-full bg-[#e3f0d9] px-2 py-0.5 text-[12.5px] font-semibold text-[#3d6b2f]">{e} {n}</span>
    ))}
  </div>
);

const Meta: React.FC<{ views: string; time: string; light?: boolean }> = ({ views, time, light }) => (
  <span className={`flex items-center gap-1 text-[11.5px] ${light ? 'text-white/85' : 'text-[#8a9a90]'}`}>
    <Eye size={12} />{views}<span className="ml-1.5">{time}</span>
  </span>
);

/** A Telegram channel filling up with the posts EduCup prepares */
export const TelegramFeed: React.FC<{ demo: DemoTournament }> = ({ demo }) => {
  const [ref, inView] = useInView<HTMLDivElement>(0.3);
  const final = demo.frames[demo.frames.length - 1];
  const finalMatch = final[final.length - 1].matches[0];
  const text = formatRoundMessage(demo.tournament, final[0], demo.teams);
  const shown = (i: number) => ({
    className: `transition-all duration-500 ease-out ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`,
    style: { transitionDelay: `${300 + i * 700}ms` },
  });

  return (
    <section className="relative overflow-hidden bg-[#c5dbb4]" style={{ backgroundImage: WALLPAPER }}>
      <div ref={ref} className="mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-12 px-6 py-24 sm:px-10 lg:grid-cols-[0.9fr_1.1fr] lg:py-28">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-[#229ED9] px-3.5 py-1.5 text-[14px] font-semibold text-white">
            <svg viewBox="0 0 24 24" className="size-4" fill="currentColor"><path d="M21.5 4.3 2.9 11.5c-1.3.5-1.3 1.2-.2 1.6l4.8 1.5 1.8 5.6c.2.6.4.8.9.8.4 0 .6-.2.9-.4l2.3-2.2 4.7 3.5c.9.5 1.5.2 1.7-.8l3.1-14.6c.3-1.3-.5-1.9-1.4-1.6zM9 14.3l8.7-5.5c.4-.3.8-.1.5.2l-7.2 6.5-.3 3.4z" /></svg>
            Telegram
          </span>
          <h2 className="mt-5 font-wide text-[38px] font-extrabold leading-[1.02] tracking-[-0.03em] text-ink sm:text-[50px]">Kanalingiz o'zi to'lib boradi</h2>
          <p className="mt-5 max-w-[32rem] text-[17px] leading-relaxed text-ink/75">
            Har bir o'yin, bosqich va chempion uchun tayyor rasm va matn. Telefonda bir bosishda ulashasiz, ota-onalar natijani shu zahoti ko'radi.
          </p>
          <ul className="mt-7 space-y-2.5 text-[16px] text-ink">
            <li><b>Post va story</b> o'lchamidagi rasmlar</li>
            <li><b>Bosqich natijalari</b> matni, nusxa olishga tayyor</li>
            <li><b>Chempion e'loni</b> eng ko'p gol urgan o'yinchi bilan</li>
          </ul>
        </div>

        <div className="mx-auto w-full max-w-[440px] overflow-hidden rounded-[26px] bg-[#e7efdf]/70 shadow-[0_40px_80px_-30px_rgba(23,38,29,.55)] ring-1 ring-black/5 backdrop-blur-sm">
          <div className="flex items-center gap-3 bg-white px-4 py-3">
            <span className="grid size-10 place-items-center rounded-full bg-pitch"><Ball size={26} /></span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-bold">EduCup | {demo.tournament.name}</p>
              <p className="text-[12.5px] text-[#8a9a90]">1 248 a'zo</p>
            </div>
          </div>
          <div className="space-y-3 px-3 py-4 sm:px-4">
            <div {...shown(0)}>
              <div className="max-w-[88%] rounded-2xl rounded-bl-md bg-white px-3.5 py-2.5 shadow-sm">
                <p className="line-clamp-[9] whitespace-pre-line text-[13.5px] leading-[1.45]">{text}</p>
                <div className="mt-1 flex justify-end"><Meta views="1,1K" time="17:05" /></div>
                <Reactions items={[['⚽', 64], ['🔥', 31]]} />
              </div>
            </div>
            <div {...shown(1)}>
              <div className="w-[230px] overflow-hidden rounded-2xl rounded-bl-md bg-white p-1 shadow-sm">
                <div className="relative h-[287px] overflow-hidden rounded-xl">
                  <div style={{ transform: 'scale(0.4222)', transformOrigin: 'top left' }}>
                    <Poster kind="match" format="post" tournament={demo.tournament} teams={demo.teams} rounds={final} match={{ match: finalMatch, roundIdx: final.length - 1 }} />
                  </div>
                  <span className="absolute bottom-2 right-2 rounded-full bg-black/45 px-2 py-0.5"><Meta views="2,4K" time="18:42" light /></span>
                </div>
                <div className="px-2 pb-1.5"><Reactions items={[['🏆', 128], ['👏', 76], ['🔥', 54]]} /></div>
              </div>
            </div>
            <div {...shown(2)}>
              <div className="ml-auto max-w-[70%] rounded-2xl rounded-br-md bg-[#effdde] px-3.5 py-2 text-[13.5px] shadow-sm">
                Tabriklaymiz, chempionlar! Keyingi turnirga ham yozamiz 🙌
                <span className="ml-2 text-[11.5px] text-[#5ea54d]">18:47 ✓✓</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
