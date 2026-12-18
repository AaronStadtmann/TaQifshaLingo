import type { ReactNode } from 'react';
import type { Stage } from '@/content/schema';
import { ART, sparklePath } from './palette';

/**
 * Illustration im Etappen-Banner (Motive aus Gjakova und dem Kosovo).
 * Flache Formen in Rosé, Creme und Gold auf dem weinroten Banner, gestrichelte Wege und Funkel-Sterne als
 * wiederkehrendes Motiv. Einheitliche viewBox 240x150, die Motive sitzen rechts (links steht der Banner-Text).
 * Hex-Farben sind hier erlaubt (Banner ist in beiden Modi weinrot), siehe palette.ts.
 */
const { rose, roseDeep, blush, cream, white, gold, goldDeep, shade } = ART;

const Spark = ({ x, y, r = 5, c = gold, o = 1 }: { x: number; y: number; r?: number; c?: string; o?: number }) => (
  <path d={sparklePath(x, y, r)} fill={c} opacity={o} />
);

/** gestrichelte Linie (Weg, Fluss, Dampf) */
const Dash = ({ d, o = 0.5, w = 1.6 }: { d: string; o?: number; w?: number }) => (
  <path d={d} fill="none" stroke={cream} strokeWidth={w} strokeLinecap="round" strokeDasharray="3 6" opacity={o} />
);

const Ground = ({ y = 128 }: { y?: number }) => <Dash d={`M96 ${y} Q170 ${y - 8} 236 ${y}`} />;

const SCENES: Record<Stage['illustration'], () => ReactNode> = {
  /* Oda: Sitzkissen, Xhezve, Holzgitterfenster */
  oda: () => (
    <>
      {/* Fenster mit Holzgitter */}
      <rect x="150" y="20" width="70" height="70" rx="6" fill={goldDeep} />
      <rect x="156" y="26" width="58" height="58" rx="3" fill={shade} opacity="0.55" />
      <path d="M156 55 H214 M185 26 V84 M156 40 H214 M156 70 H214 M170 26 V84 M200 26 V84" stroke={gold} strokeWidth="2.2" fill="none" />
      <path d="M156 55 L185 26 M185 26 L214 55 M156 55 L185 84 M185 84 L214 55" stroke={goldDeep} strokeWidth="1.6" fill="none" />
      <rect x="146" y="88" width="78" height="7" rx="3" fill={gold} />
      {/* Boden-Teppich */}
      <path d="M92 122 H232 L238 134 H86 Z" fill={blush} opacity="0.9" />
      <path d="M108 128 H218" stroke={roseDeep} strokeWidth="2" strokeDasharray="5 5" fill="none" />
      {/* Sitzkissen */}
      <path d="M100 118 Q100 98 128 98 H178 Q206 98 206 118 Z" fill={rose} />
      <path d="M100 118 H206 Q206 126 190 126 H116 Q100 126 100 118 Z" fill={roseDeep} />
      <path d="M118 104 Q128 100 140 100" stroke={cream} strokeWidth="2.4" strokeLinecap="round" fill="none" opacity="0.8" />
      <circle cx="153" cy="110" r="3.4" fill={gold} />
      {/* Xhezve */}
      <path d="M200 84 L212 84 L214 96 L198 96 Z" fill="none" />
      <g transform="translate(112 74)">
        <path d="M0 0 H22 L19 26 Q11 30 3 26 Z" fill={gold} />
        <path d="M22 5 Q32 6 30 13 Q28 19 21 17" fill="none" stroke={gold} strokeWidth="3" />
        <path d="M4 10 H18" stroke={goldDeep} strokeWidth="2" />
        <path d="M5 0 Q11 -6 17 0" fill={goldDeep} />
        <path d="M-6 8 L0 12" stroke={gold} strokeWidth="3" strokeLinecap="round" />
      </g>
      <Spark x={106} y={38} r={6} />
      <Spark x={128} y={22} r={3.4} c={cream} />
      <Spark x={232} y={100} r={3.6} />
    </>
  ),

  /* Kafe: Makiato-Tasse mit Dampf, Teeglas */
  kafe: () => (
    <>
      <Ground y={132} />
      {/* Dampf */}
      <path d="M150 62 Q144 52 150 44 Q156 36 150 28" fill="none" stroke={cream} strokeWidth="2.6" strokeLinecap="round" opacity="0.8" />
      <path d="M170 62 Q164 50 170 42 Q176 34 170 24" fill="none" stroke={cream} strokeWidth="2.6" strokeLinecap="round" opacity="0.6" />
      {/* Untertasse */}
      <ellipse cx="160" cy="124" rx="48" ry="8" fill={blush} />
      <ellipse cx="160" cy="121" rx="38" ry="5" fill={cream} />
      {/* Tasse */}
      <path d="M126 72 H194 Q194 116 160 118 Q126 116 126 72 Z" fill={cream} />
      <path d="M194 82 Q214 80 212 96 Q210 110 188 106" fill="none" stroke={cream} strokeWidth="6" strokeLinecap="round" />
      <path d="M126 72 H194" stroke={blush} strokeWidth="3" />
      <ellipse cx="160" cy="72" rx="34" ry="6" fill={goldDeep} />
      <ellipse cx="160" cy="72" rx="28" ry="4" fill={gold} opacity="0.9" />
      <path d="M134 96 Q160 104 186 96" stroke={rose} strokeWidth="3" fill="none" strokeLinecap="round" />
      {/* Teeglas mit Tulpenform */}
      <path d="M216 76 Q214 96 220 116 H232 Q234 96 232 76 Z" fill={gold} opacity="0.85" />
      <path d="M216 76 H232" stroke={cream} strokeWidth="2" />
      <path d="M219 92 H229" stroke={goldDeep} strokeWidth="2" />
      <Spark x={104} y={50} r={6} />
      <Spark x={118} y={90} r={3.4} c={cream} />
      <Spark x={226} y={50} r={4} c={cream} />
    </>
  ),

  /* Basar: Ladenreihe mit Holzläden (Çarshia e Madhe) */
  basar: () => (
    <>
      <Ground y={132} />
      {[0, 1, 2].map((i) => {
        const x = 96 + i * 46;
        const h = [64, 78, 58][i];
        const top = 124 - h;
        return (
          <g key={i}>
            <rect x={x} y={top} width="42" height={h} fill={[rose, blush, rose][i]} />
            {/* Dachvorsprung */}
            <path d={`M${x - 4} ${top} H${x + 46} L${x + 42} ${top - 9} H${x} Z`} fill={[roseDeep, rose, roseDeep][i]} />
            {/* Holzläden (aufgeklappt) */}
            <rect x={x + 5} y={top + 14} width="32" height={h - 34} rx="2" fill={shade} opacity="0.5" />
            <path d={`M${x + 5} ${top + 14} L${x + 1} ${top + 18} V${top + h - 24} L${x + 5} ${top + h - 20} Z`} fill={goldDeep} />
            <path d={`M${x + 37} ${top + 14} L${x + 41} ${top + 18} V${top + h - 24} L${x + 37} ${top + h - 20} Z`} fill={goldDeep} />
            {/* Auslage */}
            <rect x={x + 5} y={124 - 20} width="32" height="6" fill={gold} />
            <circle cx={x + 14} cy={124 - 26} r="4" fill={cream} />
            <circle cx={x + 26} cy={124 - 25} r="3.4" fill={gold} />
            {/* Markise */}
            <path d={`M${x + 3} ${top + 12} H${x + 39} L${x + 36} ${top + 20} H${x + 6} Z`} fill={[gold, cream, gold][i]} />
          </g>
        );
      })}
      {/* Wimpelkette */}
      <path d="M92 36 Q170 56 236 30" fill="none" stroke={cream} strokeWidth="1.4" opacity="0.7" />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const t = (i + 0.5) / 6.5;
        const x = 92 + t * 144;
        const y = 36 + (1 - Math.pow(2 * t - 1, 2)) * 17 - t * 6 + 2;
        return <path key={i} d={`M${x - 5} ${y} H${x + 5} L${x} ${y + 11} Z`} fill={[gold, blush, cream][i % 3]} />;
      })}
      <Spark x={110} y={16} r={5} />
      <Spark x={226} y={66} r={3.4} c={cream} />
    </>
  ),

  /* Sahat-Kulla: Uhrturm */
  'sahat-kulla': () => (
    <>
      <Ground y={134} />
      {/* kleine Häuser */}
      <path d="M92 134 V112 L108 102 L124 112 V134 Z" fill={rose} opacity="0.7" />
      <path d="M206 134 V108 L224 98 L238 108 V134 Z" fill={rose} opacity="0.7" />
      {/* Turm */}
      <path d="M148 134 L152 54 H188 L192 134 Z" fill={rose} />
      <path d="M170 54 H188 L192 134 H170 Z" fill={roseDeep} opacity="0.55" />
      <path d="M160 130 V112 Q170 102 180 112 V130 Z" fill={shade} opacity="0.5" />
      {/* Uhrkasten */}
      <rect x="146" y="40" width="48" height="20" fill={blush} />
      <rect x="142" y="54" width="56" height="7" fill={roseDeep} />
      {/* Zifferblatt */}
      <circle cx="170" cy="82" r="13" fill={cream} stroke={gold} strokeWidth="3" />
      <path d="M170 82 V73 M170 82 L177 86" stroke={shade} strokeWidth="2.2" strokeLinecap="round" fill="none" />
      {/* Glockenstube */}
      <path d="M154 40 V26 H186 V40 Z" fill={rose} />
      <path d="M160 26 V19 Q170 11 180 19 V26" fill={shade} opacity="0.5" />
      <path d="M166 26 Q166 20 170 20 Q174 20 174 26 Z" fill={gold} />
      {/* Spitze */}
      <path d="M152 26 L170 4 L188 26 Z" fill={roseDeep} />
      <path d="M170 4 V-2" stroke={gold} strokeWidth="2" />
      <circle cx="170" cy="3" r="2.6" fill={gold} />
      <Spark x={118} y={44} r={6} />
      <Spark x={222} y={46} r={4} c={cream} />
      <Spark x={104} y={86} r={3} c={cream} />
    </>
  ),

  /* Ura: Steinbogenbruecke ueber den Fluss */
  ura: () => (
    <>
      {/* Fluss */}
      <Dash d="M90 134 Q130 128 160 134 T236 134" o={0.55} />
      <Dash d="M96 144 Q140 138 170 144 T240 144" o={0.35} />
      {/* Ufer */}
      <path d="M86 112 H122 V124 H86 Z" fill={roseDeep} />
      <path d="M214 112 H240 V124 H214 Z" fill={roseDeep} />
      {/* Brücke */}
      <path d="M96 78 H236 V108 H214 Q214 124 172 124 H168 Q128 124 128 108 H104 Z" fill="none" />
      <path d="M100 80 Q168 62 236 80 V112 H212 Q208 126 168 126 Q130 126 124 112 H100 Z" fill={rose} />
      <path d="M124 112 Q128 94 168 94 Q208 94 212 112 Q208 126 168 126 Q130 126 124 112 Z" fill={shade} opacity="0.45" />
      {/* Steinfugen */}
      <path d="M124 112 Q128 94 168 94 Q208 94 212 112" fill="none" stroke={cream} strokeWidth="3" strokeDasharray="7 4" opacity="0.85" />
      <path d="M100 80 Q168 62 236 80" fill="none" stroke={cream} strokeWidth="3" strokeLinecap="round" />
      <path d="M110 92 H122 M214 92 H230 M150 80 V90 M186 80 V90" stroke={roseDeep} strokeWidth="2" strokeLinecap="round" />
      {/* Laterne */}
      <path d="M168 72 V54" stroke={goldDeep} strokeWidth="2.4" />
      <rect x="163" y="40" width="10" height="14" rx="2" fill={gold} />
      <path d="M162 40 L168 33 L174 40 Z" fill={goldDeep} />
      {/* Mond */}
      <path d="M212 20 A11 11 0 1 0 218 38 A9 9 0 1 1 212 20 Z" fill={cream} />
      <Spark x={110} y={40} r={6} />
      <Spark x={132} y={22} r={3} c={cream} />
      <Spark x={228} y={56} r={3.6} />
    </>
  ),

  /* Bjeshket: Bergkette mit kleiner Fahne */
  bjeshket: () => (
    <>
      <circle cx="208" cy="34" r="11" fill={gold} />
      {/* hinterer Berg */}
      <path d="M92 128 L138 56 L166 96 L188 68 L240 128 Z" fill={blush} opacity="0.85" />
      {/* vorderer Berg */}
      <path d="M84 134 L132 62 L162 106 L176 90 L212 134 Z" fill={rose} />
      <path d="M132 62 L162 106 L150 108 L140 92 L128 100 Z" fill={roseDeep} opacity="0.55" />
      {/* Schneekappe */}
      <path d="M132 62 L146 83 L138 80 L132 88 L126 79 L118 83 Z" fill={cream} />
      {/* Fahne */}
      <path d="M132 62 V36" stroke={cream} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M133 37 H152 L146 43 L152 49 H133 Z" fill={gold} />
      {/* Pfad */}
      <Dash d="M108 132 Q130 122 140 112 T158 100" o={0.7} />
      <Ground y={136} />
      {/* Tannen */}
      <path d="M214 134 L222 108 L230 134 Z M222 122 L230 98 L238 122 Z" fill={roseDeep} />
      <Spark x={104} y={40} r={6} />
      <Spark x={176} y={30} r={3.4} c={cream} />
      <Spark x={96} y={74} r={3} c={cream} />
    </>
  ),

  /* Qeleshe: weisse Filzkappe */
  qeleshe: () => (
    <>
      <Ground y={132} />
      {/* Kappe */}
      <path d="M104 118 C100 76 128 44 164 44 C200 44 228 76 224 118 Z" fill={cream} />
      {/* Schattenseite */}
      <path d="M196 50 C220 66 228 92 224 118 H188 C196 98 198 72 196 50 Z" fill={blush} />
      {/* Spitze */}
      <path d="M156 46 Q164 30 172 46 Z" fill={cream} />
      <circle cx="164" cy="30" r="2" fill={cream} opacity="0" />
      {/* Rand */}
      <path d="M98 118 H230 Q232 130 218 130 H110 Q96 130 98 118 Z" fill={blush} />
      {/* Nähte */}
      <path d="M114 106 C112 84 132 58 158 52 M136 112 C134 86 146 62 164 52" fill="none" stroke={rose} strokeWidth="2" strokeLinecap="round" strokeDasharray="3 5" />
      {/* Glanz */}
      <path d="M126 70 Q136 58 148 55" fill="none" stroke={white} strokeWidth="3.4" strokeLinecap="round" opacity="0.85" />
      <Spark x={102} y={40} r={6} />
      <Spark x={238} y={52} r={3.6} c={cream} />
      <Spark x={112} y={86} r={3} c={cream} />
    </>
  ),

  /* Filigran: Silber-Filigran-Brosche */
  filigran: () => (
    <>
      <circle cx="170" cy="78" r="56" fill={shade} opacity="0.28" />
      {/* Nadel */}
      <path d="M126 112 L214 44" stroke={cream} strokeWidth="2.4" strokeLinecap="round" opacity="0.9" />
      {/* äußerer Ring */}
      <circle cx="170" cy="78" r="44" fill="none" stroke={cream} strokeWidth="4" />
      <circle cx="170" cy="78" r="38" fill="none" stroke={blush} strokeWidth="2" strokeDasharray="1 5" strokeLinecap="round" />
      {/* Blütenblätter */}
      {Array.from({ length: 8 }, (_, i) => (
        <ellipse key={i} cx="170" cy="55" rx="7" ry="14" fill="none" stroke={cream} strokeWidth="2.6" transform={`rotate(${i * 45} 170 78)`} />
      ))}
      {/* Spiralen dazwischen */}
      {Array.from({ length: 8 }, (_, i) => (
        <circle key={i} cx="170" cy="45" r="3.2" fill="none" stroke={blush} strokeWidth="2" transform={`rotate(${i * 45 + 22.5} 170 78)`} />
      ))}
      <circle cx="170" cy="78" r="12" fill={gold} />
      <circle cx="170" cy="78" r="6" fill={goldDeep} />
      <circle cx="170" cy="78" r="2.4" fill={cream} />
      {/* Anhänger */}
      <path d="M170 122 V134" stroke={cream} strokeWidth="2.4" />
      <path d="M170 146 C160 138 162 130 170 134 C178 130 180 138 170 146 Z" fill={cream} />
      <Spark x={106} y={46} r={6} />
      <Spark x={232} y={104} r={4} c={cream} />
      <Spark x={226} y={30} r={3} />
    </>
  ),

  /* Libri: Buch mit Sprechblasen */
  libri: () => (
    <>
      <Ground y={136} />
      {/* Buch (aufgeschlagen) */}
      <path d="M112 74 Q150 62 172 78 V126 Q150 112 112 124 Z" fill={cream} />
      <path d="M232 74 Q194 62 172 78 V126 Q194 112 232 124 Z" fill={blush} />
      <path d="M108 78 V128 Q150 114 172 130 Q194 114 236 128 V78" fill="none" stroke={roseDeep} strokeWidth="3" strokeLinejoin="round" />
      <path d="M172 78 V130" stroke={roseDeep} strokeWidth="2.4" />
      {/* Textlinien */}
      <path d="M122 88 Q146 82 162 90 M122 98 Q146 92 162 100 M122 108 Q140 104 152 108" fill="none" stroke={rose} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M182 90 Q198 82 222 88 M182 100 Q198 92 222 98 M182 110 Q198 104 212 108" fill="none" stroke={rose} strokeWidth="2.4" strokeLinecap="round" />
      {/* Sprechblase 1 */}
      <path d="M112 22 H162 Q172 22 172 32 V46 Q172 56 162 56 H138 L126 66 L128 56 H122 Q112 56 112 46 V32 Q112 22 112 22 Z" fill={cream} />
      <circle cx="128" cy="39" r="3" fill={rose} />
      <circle cx="142" cy="39" r="3" fill={rose} />
      <circle cx="156" cy="39" r="3" fill={rose} />
      {/* Sprechblase 2 */}
      <path d="M190 14 H220 Q230 14 230 24 V34 Q230 44 220 44 H214 L216 54 L204 44 H190 Q180 44 180 34 V24 Q180 14 190 14 Z" fill={gold} />
      <path d="M192 29 H218" stroke={goldDeep} strokeWidth="3" strokeLinecap="round" strokeDasharray="1 6" />
      <Spark x={100} y={50} r={5} />
      <Spark x={236} y={70} r={3.4} c={cream} />
    </>
  ),

  /* Sheshi: Platz mit Redner­pult, Sprechblasen, Stadtsilhouette */
  sheshi: () => (
    <>
      {/* Stadtsilhouette */}
      <path d="M92 126 V100 H106 V86 H122 V104 H134 V92 L142 82 L150 92 V104 H162 V88 H176 V108 H190 V96 H204 V80 H212 L216 70 L220 80 H228 V126 Z" fill={rose} opacity="0.55" />
      <path d="M198 126 V84 M198 84 L206 78" stroke={roseDeep} strokeWidth="2" fill="none" />
      {/* Platz */}
      <Dash d="M90 134 Q168 124 240 134" o={0.55} />
      <Dash d="M100 143 Q168 135 236 143" o={0.3} />
      {/* Podest */}
      <path d="M130 126 H190 V132 H130 Z" fill={roseDeep} />
      {/* Pult */}
      <path d="M144 66 H178 L174 124 H148 Z" fill={goldDeep} />
      <path d="M140 60 H182 L178 70 H144 Z" fill={gold} />
      <path d="M152 82 H170 M152 92 H170" stroke={gold} strokeWidth="2" strokeLinecap="round" />
      {/* Mikrofon */}
      <path d="M161 60 V50" stroke={cream} strokeWidth="2.4" />
      <circle cx="161" cy="46" r="4.6" fill={cream} />
      {/* Sprechblasen */}
      <path d="M100 18 H138 Q146 18 146 26 V36 Q146 44 138 44 H124 L114 52 L116 44 H108 Q100 44 100 36 V26 Q100 18 100 18 Z" fill={cream} />
      <path d="M110 30 H136" stroke={rose} strokeWidth="3" strokeLinecap="round" strokeDasharray="1 6" />
      <path d="M180 12 H216 Q226 12 226 22 V30 Q226 40 216 40 H212 L214 50 L202 40 H180 Q170 40 170 30 V22 Q170 12 180 12 Z" fill={blush} />
      <circle cx="184" cy="26" r="2.8" fill={roseDeep} />
      <circle cx="196" cy="26" r="2.8" fill={roseDeep} />
      <circle cx="208" cy="26" r="2.8" fill={roseDeep} />
      <Spark x={94} y={64} r={4.6} />
      <Spark x={234} y={58} r={4} c={cream} />
    </>
  ),
};

export function StageIllustration({ kind, className }: { kind: Stage['illustration']; className?: string }) {
  const Scene = SCENES[kind] ?? SCENES.oda;
  return (
    <svg viewBox="0 0 240 150" className={className} aria-hidden="true" focusable="false" data-kind={kind} preserveAspectRatio="xMaxYMid meet">
      <Scene />
    </svg>
  );
}
