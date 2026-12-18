import { useState } from 'react';
import { useParams } from 'react-router';
import { Plus } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { getTopic } from '@/content';
import { SectionTabs, type Tab } from './parts/SectionTabs';
import { GrammarSection } from './sections/GrammarSection';
import { ProverbsSection } from './sections/ProverbsSection';
import { PronunciationSection } from './sections/PronunciationSection';
import { WordsPane } from './words/WordsPane';
import type { VocisSection } from './state';

const TABS: Tab<VocisSection>[] = [
  { value: 'woerter', label: 'Wörter' },
  { value: 'grammatik', label: 'Grammatik' },
  { value: 'sprichwoerter', label: 'Sprichwörter' },
  { value: 'aussprache', label: 'Aussprache' },
];

/** Vocis: alle Wörter in Deutsch, Gjakova, Standard und Tosk, dazu Grammatik, Sprichwörter und Aussprache */
export function VocisPage() {
  const param = useParams().topicId ?? '';
  const [section, setSection] = useState<VocisSection>('woerter');
  const [adding, setAdding] = useState(false);
  // Thema aus der Adresse vorfiltern; danach frei änderbar, neue Adresse gewinnt wieder
  const routeTopic = param && (getTopic(param) || param === 'eigene') ? param : '';
  const [topic, setTopic] = useState(routeTopic);
  const [lastRoute, setLastRoute] = useState(routeTopic);
  if (routeTopic !== lastRoute) {
    setLastRoute(routeTopic);
    setTopic(routeTopic);
    setSection('woerter');
  }

  return (
    <>
      <style>{`@media print{body *{visibility:hidden}#vocis-print,#vocis-print *{visibility:visible}#vocis-print{position:absolute;left:0;top:0;width:100%}}`}</style>
      <div className="print:hidden">
        <PageHeader
          title="Vocis"
          subtitle="Alle Wörter in Deutsch, Gjakova, Standard und Tosk."
          action={
            <Button
              onClick={() => {
                setSection('woerter');
                setAdding(true);
              }}
            >
              <Plus size={20} aria-hidden />
              Wort hinzufügen
            </Button>
          }
        />
        <SectionTabs value={section} tabs={TABS} onChange={setSection} label="Bereich" idPrefix="vocis" />
      </div>
      <div
        role="tabpanel"
        id="vocis-panel"
        aria-labelledby={`vocis-tab-${section}`}
        className="mt-5"
      >
        {section === 'woerter' && (
          <WordsPane topicId={topic} onTopicChange={setTopic} adding={adding} setAdding={setAdding} />
        )}
        {section === 'grammatik' && <GrammarSection />}
        {section === 'sprichwoerter' && <ProverbsSection />}
        {section === 'aussprache' && <PronunciationSection />}
      </div>
    </>
  );
}
