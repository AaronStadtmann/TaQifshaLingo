import type { DialectKey } from '@/content/schema';
import type { Response, Step, StepResult } from '../engine/types';

/** Gemeinsame Props aller Übungsansichten */
export interface StepViewProps<S extends Step = Step> {
  step: S;
  /** abgefragte Form (beim Start der Lektion festgelegt) */
  dialect: DialectKey;
  response: Response | undefined;
  onResponse: (r: Response | undefined) => void;
  /** nach dem Prüfen gesetzt: Optionen werden markiert, Eingaben gesperrt */
  result: StepResult | undefined;
  /** Schritte, die sich selbst bewerten (Karteikarte, Paare) */
  onComplete: (r: StepResult) => void;
  /** Platz unten für eigene Knöpfe (Karteikarte, Paare) */
  footer: HTMLElement | null;
  /** Grammatikkarte öffnen */
  onOpenGrammar: () => void;
}
