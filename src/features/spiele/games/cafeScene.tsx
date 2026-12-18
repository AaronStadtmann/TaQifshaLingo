import { Apple, Banana, Bean, Beef, Beer, Cake, Candy, Carrot, Cherry, Citrus, Coffee, CookingPot, Cookie, Croissant, Drumstick, Droplets, Egg, Fish, GlassWater, Grape, Hamburger, IceCreamCone, Leaf, Milk, Nut, Pizza, Salad, Sandwich, Soup, UtensilsCrossed, Wheat, Wine, type LucideIcon } from 'lucide-react';
import type { MenuIcon } from '../logic/cafe';

export const MENU_ICONS: Record<MenuIcon, LucideIcon> = {
  coffee: Coffee,
  tea: Leaf,
  water: Droplets,
  juice: GlassWater,
  milk: Milk,
  beer: Beer,
  wine: Wine,
  bread: Wheat,
  pastry: Croissant,
  cake: Cake,
  cookie: Cookie,
  icecream: IceCreamCone,
  soup: Soup,
  salad: Salad,
  pizza: Pizza,
  chicken: Drumstick,
  fish: Fish,
  meat: Beef,
  egg: Egg,
  bean: Bean,
  fruit: Apple,
  cherry: Cherry,
  grape: Grape,
  banana: Banana,
  citrus: Citrus,
  vegetable: Carrot,
  nut: Nut,
  sweets: Candy,
  sandwich: Sandwich,
  burger: Hamburger,
  pot: CookingPot,
  plate: UtensilsCrossed,
};

/** Kleidung der Gäste (Szene: feste Farben erlaubt) */
const GUESTS = [
  { coat: '#2f6f8f', skin: '#e0ac84', hair: '#2b1a12' },
  { coat: '#8a4f7d', skin: '#c98e62', hair: '#1c1410' },
  { coat: '#4f7a4a', skin: '#efc29b', hair: '#6b4a2a' },
  { coat: '#c7803a', skin: '#a8714a', hair: '#15100d' },
  { coat: '#5a5f9e', skin: '#e7b48a', hair: '#8a6a3a' },
];

/** Café im Basar: Markise, Tresen, Baca mit Fes und ein Gast. Rein dekorativ. */
export function CafeScene({ guest, mood }: { guest: number; mood: 'idle' | 'happy' | 'oops' }) {
  const g = GUESTS[guest % GUESTS.length];
  const stripes = Array.from({ length: 10 }, (_, i) => i);
  return (
    <svg viewBox="0 0 400 170" preserveAspectRatio="xMidYMid slice" className="block h-full w-full" role="img" aria-label="Das Café im Basar: Baca steht hinter dem Tresen, links wartet ein Gast.">
      <defs>
        <linearGradient id="cafe-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6e6c8" />
          <stop offset="1" stopColor="#ecd2a6" />
        </linearGradient>
      </defs>
      <rect width="400" height="170" fill="url(#cafe-wall)" />
      {/* Fliesen-Band */}
      <rect y="112" width="400" height="20" fill="#b9885a" opacity=".25" />
      {/* Markise */}
      {stripes.map((i) => (
        <path key={i} d={`M${i * 40} 0 h40 v22 q-20 14 -40 0 z`} fill={i % 2 ? '#f4ead7' : '#a8322b'} />
      ))}
      {/* Lampen */}
      <g stroke="#6b4a2a" strokeWidth="1.5">
        <line x1="120" y1="30" x2="120" y2="48" />
        <line x1="280" y1="30" x2="280" y2="48" />
      </g>
      <path d="M110 58 q10 -16 20 0 z" fill="#c9803a" />
      <path d="M270 58 q10 -16 20 0 z" fill="#c9803a" />
      <circle cx="120" cy="60" r="4" fill="#ffd77a" />
      <circle cx="280" cy="60" r="4" fill="#ffd77a" />
      {/* Regal mit Gläsern und Kupferkanne */}
      <rect x="226" y="72" width="150" height="5" rx="2" fill="#7b4a2b" />
      <rect x="236" y="56" width="10" height="16" rx="2" fill="#e9d9bc" />
      <rect x="252" y="60" width="10" height="12" rx="2" fill="#e9d9bc" />
      <path d="M330 72 v-18 q0 -8 12 -8 q12 0 12 8 v18 z" fill="#c9803a" />
      <rect x="338" y="40" width="8" height="6" rx="2" fill="#b36d2c" />

      {/* Baca hinter dem Tresen */}
      <g>
        <path d="M284 140 q0 -34 28 -34 q28 0 28 34 z" fill="#f4ead7" />
        <rect x="300" y="108" width="24" height="10" fill="#e0ac84" />
        <circle cx="312" cy="92" r="19" fill="#e7b48a" />
        <path d="M296 84 h32 l-3 -16 h-26 z" fill="#a8322b" />
        <line x1="328" y1="70" x2="338" y2="82" stroke="#1c1410" strokeWidth="2" />
        <circle cx="338" cy="83" r="2.5" fill="#1c1410" />
        <path d="M298 100 q14 -6 28 0 q-6 9 -14 3 q-8 6 -14 -3z" fill="#2b1a12" />
        <circle cx="305" cy="90" r="2" fill="#2b1a12" />
        <circle cx="319" cy="90" r="2" fill="#2b1a12" />
        {mood === 'oops' ? (
          <path d="M306 108 q6 -4 12 0" stroke="#7b2d1d" strokeWidth="2" fill="none" strokeLinecap="round" />
        ) : (
          <path d="M306 106 q6 5 12 0" stroke="#7b2d1d" strokeWidth="2" fill="none" strokeLinecap="round" />
        )}
      </g>

      {/* Gast */}
      <g>
        <path d={`M60 150 q0 -44 36 -44 q36 0 36 44 z`} fill={g.coat} />
        <circle cx="96" cy="84" r="20" fill={g.skin} />
        <path d="M76 82 q2 -22 20 -22 q18 0 20 22 q-8 -10 -20 -10 q-12 0 -20 10z" fill={g.hair} />
        <circle cx="89" cy="86" r="2" fill="#2b1a12" />
        <circle cx="103" cy="86" r="2" fill="#2b1a12" />
        <path d={mood === 'oops' ? 'M90 98 q6 -4 12 0' : 'M90 96 q6 5 12 0'} stroke="#7b2d1d" strokeWidth="2" fill="none" strokeLinecap="round" />
      </g>

      {/* Tresen */}
      <rect y="132" width="400" height="38" fill="#7b4a2b" />
      <rect y="132" width="400" height="6" fill="#9a6339" />
      <rect x="40" y="146" width="320" height="2" fill="#5e3820" opacity=".5" />
      {/* Tasse und Teller auf dem Tresen */}
      <ellipse cx="200" cy="132" rx="16" ry="3" fill="#e9d9bc" />
      <path d="M192 132 v-8 h16 v8" fill="#f4ead7" />
    </svg>
  );
}
