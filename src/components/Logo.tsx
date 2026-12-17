import { Foffelli } from './coach/Foffelli';

/** Logo: Foffelli im rosa Quadrat + Schriftzug */
export function Logo({ withText = true }: { withText?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-soft">
        <Foffelli size={32} />
      </span>
      {withText && <span className="text-[22px] font-extrabold tracking-[-0.03em] text-ink">TaqifshaLingo</span>}
    </span>
  );
}
