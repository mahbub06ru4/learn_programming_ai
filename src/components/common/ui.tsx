import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import { Star } from 'lucide-react';

type Tone = 'brand' | 'sun' | 'leaf' | 'grape' | 'ghost' | 'danger';
const TONES: Record<Tone, string> = {
  brand: 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm',
  sun: 'bg-orange-500 text-white hover:bg-orange-600 shadow-sm',
  leaf: 'bg-green-600 text-white hover:bg-green-700 shadow-sm',
  grape: 'bg-purple-600 text-white hover:bg-purple-700 shadow-sm',
  ghost: 'bg-white text-indigo-900 border-2 border-indigo-200 hover:bg-indigo-50',
  danger: 'bg-white text-red-700 border-2 border-red-200 hover:bg-red-50',
};
const base = 'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 min-h-11 font-semibold transition active:scale-[.98] disabled:opacity-50 disabled:active:scale-100';

export function Button({ tone = 'brand', className = '', ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: Tone }) {
  return <button type="button" {...p} className={`${base} ${TONES[tone]} ${className}`} />;
}
export function LinkButton({ tone = 'brand', className = '', ...p }: LinkProps & { tone?: Tone }) {
  return <Link {...p} className={`${base} ${TONES[tone]} ${className}`} />;
}

export function Card({ children, className = '', as: Tag = 'div' }: { children: ReactNode; className?: string; as?: 'div' | 'section' | 'article' }) {
  return <Tag className={`rounded-2xl bg-white p-4 sm:p-5 shadow-sm ring-1 ring-indigo-100 ${className}`}>{children}</Tag>;
}

export function PageTitle({ title, subtitle, emoji }: { title: string; subtitle?: string; emoji?: string }) {
  return (
    <header className="mb-5">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-indigo-950">
        {emoji && <span aria-hidden className="mr-2">{emoji}</span>}
        {title}
      </h1>
      {subtitle && <p className="mt-1 text-indigo-900/80 max-w-3xl">{subtitle}</p>}
    </header>
  );
}

export function Pill({ children, tone = 'indigo' }: { children: ReactNode; tone?: 'indigo' | 'green' | 'orange' | 'purple' | 'gray' | 'red' | 'blue' }) {
  const t = { indigo: 'bg-indigo-100 text-indigo-800', green: 'bg-green-100 text-green-800', orange: 'bg-orange-100 text-orange-800', purple: 'bg-purple-100 text-purple-800', gray: 'bg-gray-100 text-gray-700', red: 'bg-red-100 text-red-800', blue: 'bg-blue-100 text-blue-800' }[tone];
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${t}`}>{children}</span>;
}

export function ProgressBar({ value, label, tone = 'indigo' }: { value: number; label?: string; tone?: 'indigo' | 'green' | 'orange' }) {
  const pct = Math.max(0, Math.min(100, Math.round(value * 100)));
  const c = { indigo: 'bg-indigo-600', green: 'bg-green-500', orange: 'bg-orange-500' }[tone];
  return (
    <div role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={label} className="h-3 w-full rounded-full bg-indigo-100 overflow-hidden">
      <div className={`h-full rounded-full ${c} transition-all`} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Stars({ n, max = 3, size = 18 }: { n: number; max?: number; size?: number }) {
  return (
    <span className="inline-flex" aria-label={`${n} / ${max} stars`}>
      {Array.from({ length: max }, (_, i) => (
        <Star key={i} size={size} className={i < n ? 'fill-amber-400 text-amber-500' : 'text-gray-300'} aria-hidden />
      ))}
    </span>
  );
}

export const TRACK_COLORS: Record<string, { bg: string; ring: string; text: string; solid: string }> = {
  orange: { bg: 'bg-orange-50', ring: 'ring-orange-200', text: 'text-orange-800', solid: 'bg-orange-500' },
  blue: { bg: 'bg-blue-50', ring: 'ring-blue-200', text: 'text-blue-800', solid: 'bg-blue-600' },
  purple: { bg: 'bg-purple-50', ring: 'ring-purple-200', text: 'text-purple-800', solid: 'bg-purple-600' },
  indigo: { bg: 'bg-indigo-50', ring: 'ring-indigo-200', text: 'text-indigo-800', solid: 'bg-indigo-600' },
  green: { bg: 'bg-green-50', ring: 'ring-green-200', text: 'text-green-800', solid: 'bg-green-600' },
};

export function Note({ children, tone = 'blue' }: { children: ReactNode; tone?: 'blue' | 'amber' | 'green' | 'red' }) {
  const t = { blue: 'bg-blue-50 text-blue-900 ring-blue-200', amber: 'bg-amber-50 text-amber-900 ring-amber-200', green: 'bg-green-50 text-green-900 ring-green-200', red: 'bg-red-50 text-red-900 ring-red-200' }[tone];
  return <div className={`rounded-xl p-3 text-sm ring-1 ${t}`}>{children}</div>;
}
