import type { Step } from '../engine/types';
import { BuildView } from './BuildView';
import { ChoiceView, DialectView } from './ChoiceViews';
import { ClozeView } from './ClozeView';
import { DialogChoiceView, DialogReadView } from './DialogViews';
import { FlashcardView } from './FlashcardView';
import { GrammarView, IntroView } from './IntroViews';
import { PairsView } from './PairsView';
import type { StepViewProps } from './types';

/** Wählt die Ansicht passend zur Schrittart */
export function StepView(props: StepViewProps<Step>) {
  const { step, dialect, onOpenGrammar } = props;
  switch (step.kind) {
    case 'intro':
      return <IntroView step={step} dialect={dialect} />;
    case 'grammar':
      return <GrammarView step={step} onOpenGrammar={onOpenGrammar} />;
    case 'dialog-read':
      return <DialogReadView step={step} dialect={dialect} />;
    case 'flashcard':
      return <FlashcardView {...props} step={step} />;
    case 'cloze':
      return <ClozeView {...props} step={step} />;
    case 'choice':
      return <ChoiceView {...props} step={step} />;
    case 'build':
      return <BuildView {...props} step={step} />;
    case 'pairs':
      return <PairsView {...props} step={step} />;
    case 'dialect':
      return <DialectView {...props} step={step} />;
    case 'dialog-choice':
      return <DialogChoiceView {...props} step={step} />;
  }
}

