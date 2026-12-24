import React from 'react';
import { X } from 'lucide-react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'whistle' | 'onDark';
type Size = 'sm' | 'md' | 'lg';

const variants: Record<Variant, string> = {
  primary: 'bg-pitch text-white hover:bg-pitch-hover border border-pitch',
  secondary: 'bg-paper text-ink border border-line hover:border-muted/50',
  ghost: 'text-muted hover:text-ink hover:bg-chalk border border-transparent',
  danger: 'bg-paper text-card-red border border-card-red/40 hover:bg-card-red hover:text-white',
  whistle: 'bg-whistle text-ink border border-whistle hover:brightness-95',
  onDark: 'bg-white/12 text-white border border-white/20 hover:bg-white/20',
};

const sizes: Record<Size, string> = {
  sm: 'h-9 px-3 text-[13px] rounded-lg gap-1.5',
  md: 'h-11 px-4 text-[14px] rounded-lg gap-2',
  lg: 'h-14 px-6 text-[16px] rounded-xl gap-2.5',
};

export const Button = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size }>(
  ({ variant = 'primary', size = 'md', className = '', children, ...props }, ref) => (
    <button
      ref={ref}
      className={`inline-flex items-center justify-center whitespace-nowrap font-semibold transition-[background,color,border,filter] disabled:opacity-45 disabled:pointer-events-none [&_svg]:size-[1.15em] [&_svg]:shrink-0 ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
);
Button.displayName = 'Button';

export const PageHeader: React.FC<{ title: React.ReactNode; description?: React.ReactNode; actions?: React.ReactNode }> = ({ title, description, actions }) => (
  <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
    <div className="min-w-0">
      <h1 className="font-wide text-[30px] md:text-[38px] font-extrabold leading-[1.05] tracking-[-0.025em]">{title}</h1>
      {description && <p className="mt-2 text-[15px] text-muted max-w-[62ch]">{description}</p>}
    </div>
    {actions && <div className="flex flex-wrap gap-2.5">{actions}</div>}
  </header>
);

export const Panel: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <section className={`bg-paper border border-line rounded-xl ${className}`}>{children}</section>
);

export const SectionTitle: React.FC<{ children: React.ReactNode; action?: React.ReactNode }> = ({ children, action }) => (
  <div className="flex items-baseline justify-between gap-3 mb-3">
    <h2 className="text-[15px] font-bold">{children}</h2>
    {action}
  </div>
);

export const Empty: React.FC<{ title: string; children?: React.ReactNode; action?: React.ReactNode }> = ({ title, children, action }) => (
  <div className="rounded-xl border border-dashed border-line bg-paper/60 px-6 py-12 text-center">
    <p className="font-bold text-[17px]">{title}</p>
    {children && <p className="mt-1.5 text-[14px] text-muted max-w-[46ch] mx-auto">{children}</p>}
    {action && <div className="mt-5 flex justify-center">{action}</div>}
  </div>
);

/** Bottom sheet on phones, centred dialog on larger screens */
export const Sheet: React.FC<{ open: boolean; onClose: () => void; label: string; children: React.ReactNode; className?: string }> = ({ open, onClose, label, children, className = '' }) => {
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-ink/50" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        onClick={e => e.stopPropagation()}
        className={`animate-sheet relative w-full sm:max-w-[480px] max-h-[94dvh] overflow-hidden rounded-t-2xl sm:rounded-2xl bg-chalk flex flex-col ${className}`}
      >
        {children}
      </div>
    </div>
  );
};

export const CloseButton: React.FC<{ onClick: () => void; className?: string; label?: string }> = ({ onClick, className = '', label = 'Yopish' }) => (
  <button onClick={onClick} aria-label={label} className={`size-10 grid place-items-center rounded-full hover:bg-black/10 ${className}`}>
    <X size={20} />
  </button>
);

export const CardChip: React.FC<{ color: 'yellow' | 'red'; className?: string }> = ({ color, className = '' }) => (
  <span aria-hidden className={`inline-block w-[10px] h-[13px] rounded-[2px] shrink-0 ${color === 'yellow' ? 'bg-whistle' : 'bg-card-red'} ${className}`} />
);

export const BallIcon: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 20 20" aria-hidden className={`size-[18px] shrink-0 ${className}`}>
    <circle cx="10" cy="10" r="8.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
    <path d="M10 5.6 14 8.5l-1.5 4.6h-5L6 8.5z" fill="currentColor" />
  </svg>
);
