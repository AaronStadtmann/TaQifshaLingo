import { describe, expect, it } from 'vitest';
import { correctionText, validateCorrection } from './correction';

const w = {
  id: 'essen-001',
  topicId: 'essen',
  de: 'das Brot',
  gj: 'buk',
  st: 'bukë',
  to: 'bukë',
  example: { de: 'Das Brot ist warm.', gj: 'Buka osht e ngrohtë.', st: 'Buka është e ngrohtë.', to: 'Buka është e ngrohtë.' },
};

describe('correction', () => {
  it('verlangt einen Vorschlag oder eine Bemerkung', () => {
    expect(validateCorrection({ field: 'gj', suggestion: '', comment: ' ' }).suggestion).toBeTruthy();
    expect(validateCorrection({ field: 'gj', suggestion: 'bukë', comment: '' })).toEqual({});
  });
  it('erzeugt einen Text mit ID, allen Formen und dem Vorschlag', () => {
    const t = correctionText(w, 'Essen', { field: 'gj', suggestion: ' bukë ', comment: 'So sagt meine Tante.' });
    expect(t).toContain('ID essen-001');
    expect(t).toContain('Gjakova „buk“');
    expect(t).toContain('Betrifft: Gjakova-Form');
    expect(t).toContain('Richtig wäre: bukë');
    expect(t).toContain('Bemerkung: So sagt meine Tante.');
    expect(t).not.toContain('Beispiel jetzt');
  });
  it('zeigt beim Beispielsatz den aktuellen Satz', () => {
    const t = correctionText(w, 'Essen', { field: 'beispiel', suggestion: '', comment: 'Tosk klingt anders.' });
    expect(t).toContain('Beispiel jetzt: Das Brot ist warm.');
    expect(t).not.toContain('Richtig wäre');
  });
});
