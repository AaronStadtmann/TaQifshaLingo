import type { DialectKey, Forms } from '@/content/schema';
import { DialectTag, dialectText } from '@/components/DialectTag';
import { cn } from '@/lib/cn';

const ORDER: DialectKey[] = ['gj', 'st', 'to'];

/**
 * Ein Satz in allen drei Formen untereinander, jede mit Etikett GJ / ST / TO, darunter optional Deutsch.
 * `first` stellt eine Form nach oben (z. B. die eingestellte).
 */
export function TriLines({
  forms,
  de,
  first,
  size = 'md',
  className,
}: {
  forms: Forms;
  de?: string;
  first?: DialectKey;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const order = first ? [first, ...ORDER.filter((d) => d !== first)] : ORDER;
  const text = { sm: 'text-[14.5px]', md: 'text-[16px]', lg: 'text-[17px]' }[size];
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      {order.map((d, i) => (
        <p key={d} className="flex items-baseline gap-2">
          <DialectTag d={d} className="relative top-[-1px] shrink-0" />
          <span lang="sq" className={cn('leading-snug', text, dialectText(d), i === 0 ? 'font-bold' : 'font-semibold')}>
            {forms[d]}
          </span>
        </p>
      ))}
      {de && <p className={cn('mt-0.5 leading-snug text-ink-2', size === 'sm' ? 'text-[13.5px]' : 'text-[15px]')}>{de}</p>}
    </div>
  );
}
