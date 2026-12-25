import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../ui';
import { Logo, scrollTo } from './shared';

/** Compact navigation that slides in once the hero has scrolled away */
export const StickyNav: React.FC<{ cta: string }> = ({ cta }) => {
  const [shown, setShown] = React.useState(false);
  React.useEffect(() => {
    const onScroll = () => setShown(window.scrollY > window.innerHeight * 0.85);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return (
    <div className={`fixed inset-x-0 top-3 z-50 flex justify-center px-3 transition-all duration-300 ${shown ? 'translate-y-0 opacity-100' : 'pointer-events-none -translate-y-6 opacity-0'}`}>
      <nav className="flex w-full max-w-[860px] items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#07170e]/85 py-2 pl-4 pr-2 text-white shadow-[0_20px_40px_-15px_rgba(0,0,0,.6)] backdrop-blur-xl" aria-label="Sahifa menyusi">
        <a href="#" onClick={e => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="scale-90 origin-left"><Logo /></a>
        <div className="hidden items-center gap-5 text-[14px] text-white/70 md:flex">
          <a href="#tablo" onClick={scrollTo('tablo')} className="hover:text-white">Jonli tablo</a>
          <a href="#qanday" onClick={scrollTo('qanday')} className="hover:text-white">Qanday ishlaydi</a>
          <a href="#savollar" onClick={scrollTo('savollar')} className="hover:text-white">Savollar</a>
        </div>
        <Link to="/turnir"><Button variant="whistle" size="sm">{cta}</Button></Link>
      </nav>
    </div>
  );
};

const SEAT_COLORS = ['#F2C230', '#D64933', '#2E86AB', '#FFFFFF', '#14917F', '#8E5BD6'];

/** Footer under the stands: rows of seats with a few fans standing up */
export const StandsFooter: React.FC = () => {
  const rows = 7;
  const cols = 64;
  return (
    <footer className="bg-[#04110a] text-white/60">
      <div className="overflow-hidden border-t border-white/10 pt-6" aria-hidden>
        <div className="mx-auto grid w-max gap-[6px]" style={{ gridTemplateColumns: `repeat(${cols}, 14px)` }}>
          {Array.from({ length: rows * cols }, (_, k) => {
            const r = Math.floor(k / cols);
            const c = k % cols;
            const seed = (r * 131 + c * 71) % 97;
            const fan = seed % 5 === 0;
            const color = fan ? SEAT_COLORS[seed % SEAT_COLORS.length] : '#1b3326';
            return (
              <span
                key={k}
                className="h-[10px] rounded-t-[5px]"
                style={{
                  background: color,
                  opacity: 0.35 + r * 0.09,
                  animation: fan ? `crowd-wave 1.8s ease-in-out ${((c * 60) % 1800) / 1000}s infinite` : undefined,
                }}
              />
            );
          })}
        </div>
      </div>
      <div className="mx-auto flex max-w-[1240px] flex-col gap-3 px-6 py-8 text-[14px] sm:flex-row sm:items-center sm:justify-between sm:px-10">
        <span className="text-white"><Logo /></span>
        <span>O'quv markazlari uchun futbol turnirlari</span>
        <Link to="/turnir" className="font-semibold text-whistle hover:underline">Ilovani ochish</Link>
      </div>
    </footer>
  );
};
