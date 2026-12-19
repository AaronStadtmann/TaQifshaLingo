import { Foffelli } from './coach/Foffelli';

/** Logo: Foffelli (Französische Bulldogge) im rosa Quadrat + Schriftzug */
export function Logo({ withText = true }: { withText?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="grid h-10 w-10 place-items-center overflow-hidden rounded-xl bg-brand-soft">
        <Foffelli size={36} className="translate-y-[3px]" />
      </span>
      {withText && <span className="text-[22px] font-extrabold tracking-[-0.03em] text-ink">TaqifshaLingo</span>}
    </span>
  );
}
