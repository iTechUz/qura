import React from 'react';
import { Ball } from './fx';

const LEAD = {
  q: 'Pullikmi? Yo\'q — EduCup bepul',
  a: 'Turnir boshqaruvi o\'quv markazlari uchun bepul va ro\'yxatdan o\'tishni talab qilmaydi. Saytni ochasiz, turnir nomini yozasiz va bir necha daqiqada birinchi qura tayyor bo\'ladi. Hech qanday ilova o\'rnatish shart emas: hammasi brauzerda, kompyuterda ham, telefonda ham ishlaydi.',
};

const ARTICLES = [
  { q: 'Ma\'lumotlar qayerda saqlanadi?', a: 'Turnirni ochgan qurilmangiz brauzerida. Boshqa qurilmaga o\'tish uchun Telegram bo\'limidan zaxira nusxa olib, o\'sha yerda tiklaysiz.' },
  { q: 'Telefonda ishlaydimi?', a: 'Ha. Natija kiritish aynan telefonda, maydon chetida turib ishlatishga mo\'ljallangan: katta tugmalar, bir qo\'lda ishlash.' },
  { q: 'Qurani zalda ko\'rsatsa bo\'ladimi?', a: '"Ekranga chiqarish" proyektor yoki televizor uchun alohida oyna ochadi va boshqa oynada kiritilgan natijalarni o\'zi ko\'rsatib boradi.' },
];

const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
const now = new Date();
const today = `${now.getDate()}-${MONTHS[now.getMonth()]}, ${now.getFullYear()}`;

/** FAQ as the front page of a sports paper */
export const Newspaper: React.FC = () => (
  <section id="savollar" className="scroll-mt-20 bg-[#d8d2c4] px-4 py-20 sm:px-10 sm:py-28">
    <div
      className="mx-auto max-w-[1100px] -rotate-[0.4deg] bg-[#f4f0e6] px-6 py-8 text-[#1d1d1b] shadow-[0_30px_60px_-25px_rgba(0,0,0,.45)] sm:px-12 sm:py-12"
      style={{ backgroundImage: 'radial-gradient(rgba(0,0,0,.035) 1px, transparent 1.2px)', backgroundSize: '4px 4px' }}
    >
      {/* Masthead */}
      <div className="border-b-[3px] border-double border-[#1d1d1b] pb-4 text-center">
        <p className="font-wide text-[44px] font-extrabold uppercase leading-none tracking-[-0.02em] sm:text-[84px]">EduCup Sport</p>
      </div>
      <div className="flex flex-wrap justify-between gap-2 border-b border-[#1d1d1b] py-2 text-[12px] font-semibold uppercase tracking-wide sm:text-[13px]">
        <span>№ 1</span>
        <span>{today}</span>
        <span>Savol-javob soni</span>
      </div>

      {/* Lead story */}
      <article className="grid gap-8 border-b border-[#1d1d1b] py-8 md:grid-cols-[1.35fr_1fr]">
        <div>
          <h2 className="font-wide text-[34px] font-extrabold leading-[1] tracking-[-0.03em] sm:text-[52px]">{LEAD.q}</h2>
          <p className="mt-5 font-serif text-[17px] leading-[1.7] first-letter:float-left first-letter:mr-2 first-letter:font-wide first-letter:text-[64px] first-letter:font-extrabold first-letter:leading-[0.85]">
            {LEAD.a}
          </p>
        </div>
        <figure>
          <div className="relative grid aspect-[4/3] place-items-center overflow-hidden bg-[#1d1d1b]" style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,.18) 1.4px, transparent 1.6px)', backgroundSize: '7px 7px' }}>
            <Ball size={150} className="grayscale contrast-125" />
            <span className="absolute bottom-3 left-3 font-wide text-[28px] font-extrabold uppercase text-white/90">Gol!</span>
          </div>
          <figcaption className="mt-2 font-serif text-[13px] italic text-[#55524b]">Rasm: Qish kubogi 2026 finali, hal qiluvchi zarba.</figcaption>
        </figure>
      </article>

      {/* Columns */}
      <div className="grid gap-8 pt-8 md:grid-cols-3 md:gap-0 md:divide-x md:divide-[#1d1d1b]/40">
        {ARTICLES.map((x, i) => (
          <article key={x.q} className={`${i > 0 ? 'md:pl-7' : ''} ${i < ARTICLES.length - 1 ? 'md:pr-7' : ''}`}>
            <h3 className="font-wide text-[22px] font-extrabold leading-[1.08] tracking-[-0.02em]">{x.q}</h3>
            <p className="mt-3 font-serif text-[15.5px] leading-[1.65]">{x.a}</p>
          </article>
        ))}
      </div>
    </div>
  </section>
);
