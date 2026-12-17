import { parseBold } from '@/lib/text';

/** Text mit **fett**-Markierungen */
export function Rich({ text, className }: { text: string; className?: string }) {
  return (
    <span className={className}>
      {parseBold(text).map((p, i) => (p.bold ? <strong key={i} className="font-bold text-ink">{p.text}</strong> : <span key={i}>{p.text}</span>))}
    </span>
  );
}
