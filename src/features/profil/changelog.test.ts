import { describe, expect, it } from 'vitest';
import changelog from '../../../CHANGELOG.md?raw';
import { compareVersions, findEntry, parseChangelog, parseInline, shouldAnnounce } from './changelog';

const SAMPLE = `# Was ist neu

Einleitung mit \`pnpm version:snapshot\`, die nicht in der App erscheinen soll.

## v0.2.0 – Profil und Willkommen (20.12.2026)

- Profil mit **Statistik** und Abzeichen
- Sicherung exportieren
  und wieder laden
* Willkommen beim ersten Start

## v0.1.0 – Grundgerüst (17.12.2026)

- Erste Version
`;

describe('parseChangelog', () => {
  it('liest Versionen, Titel, Datum und Punkte', () => {
    const entries = parseChangelog(SAMPLE);
    expect(entries).toHaveLength(2);
    expect(entries[0]).toEqual({
      heading: 'v0.2.0 – Profil und Willkommen (20.12.2026)',
      version: '0.2.0',
      title: 'Profil und Willkommen',
      date: '20.12.2026',
      items: ['Profil mit **Statistik** und Abzeichen', 'Sicherung exportieren und wieder laden', 'Willkommen beim ersten Start'],
    });
    expect(entries[1].version).toBe('0.1.0');
    expect(entries[1].items).toEqual(['Erste Version']);
  });

  it('überspringt Titel und Einleitung', () => {
    const entries = parseChangelog(SAMPLE);
    expect(entries.flatMap((e) => e.items).join(' ')).not.toContain('Einleitung');
  });

  it('kommt mit Überschriften ohne Version und Windows-Zeilenenden klar', () => {
    const entries = parseChangelog('## Demnächst\r\n- Spiele\r\n');
    expect(entries).toEqual([{ heading: 'Demnächst', version: undefined, title: 'Demnächst', date: undefined, items: ['Spiele'] }]);
  });

  it('liefert eine leere Liste für leeren Text', () => {
    expect(parseChangelog('')).toEqual([]);
  });

  it('liest die echte CHANGELOG.md', () => {
    const entries = parseChangelog(changelog);
    expect(entries.length).toBeGreaterThan(0);
    expect(entries[0].version).toMatch(/^\d+\.\d+\.\d+$/);
    expect(entries[0].items.length).toBeGreaterThan(0);
  });
});

describe('parseInline', () => {
  it('erkennt fett und code', () => {
    expect(parseInline('A **b** `c` d')).toEqual([
      { text: 'A ', kind: 'text' },
      { text: 'b', kind: 'bold' },
      { text: ' ', kind: 'text' },
      { text: 'c', kind: 'code' },
      { text: ' d', kind: 'text' },
    ]);
  });
});

describe('Versionen', () => {
  it('vergleicht numerisch statt alphabetisch', () => {
    expect(compareVersions('0.10.0', '0.9.0')).toBeGreaterThan(0);
    expect(compareVersions('v1.0.0', '1.0.0')).toBe(0);
    expect(compareVersions('1.0.0', '1.0.1')).toBeLessThan(0);
  });

  it('findet den Eintrag zur Version', () => {
    expect(findEntry(parseChangelog(SAMPLE), 'v0.1.0')?.title).toBe('Grundgerüst');
    expect(findEntry(parseChangelog(SAMPLE), '9.9.9')).toBeUndefined();
  });

  it('kündigt nur echte Updates an', () => {
    expect(shouldAnnounce('0.2.0', undefined, false)).toBe(false);
    expect(shouldAnnounce('0.2.0', undefined, true)).toBe(true);
    expect(shouldAnnounce('0.2.0', '0.1.0', true)).toBe(true);
    expect(shouldAnnounce('0.2.0', '0.2.0', true)).toBe(false);
    expect(shouldAnnounce('0.1.0', '0.2.0', true)).toBe(false);
  });
});
