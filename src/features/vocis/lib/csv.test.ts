import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  BOM,
  TEMPLATE_CSV,
  decodeCsvBytes,
  duplicateKey,
  matchTopic,
  parseWordsCsv,
  toCsv,
} from './csv';
import { parsePos } from './labels';

const topics = [
  { id: 'begruessung', title: 'Begrüßung', titleSq: 'Përshëndetja' },
  { id: 'essen', title: 'Essen', titleSq: 'Ushqimi' },
];

describe('toCsv', () => {
  it('schreibt BOM, Semikolon und die sechs Spalten', () => {
    const csv = toCsv([{ de: 'Tee', gj: 'çaj', st: 'çaj', to: 'çaj', pos: 'nomen', topic: 'Essen' }]);
    expect(csv.startsWith(BOM)).toBe(true);
    const lines = csv.slice(1).trim().split('\r\n');
    expect(lines[0]).toBe('Deutsch;Gjakova;Standard;Tosk;Wortart;Thema');
    expect(lines[1]).toBe('Tee;çaj;çaj;çaj;Nomen;Essen');
  });
  it('setzt Felder mit Semikolon in Anführungszeichen', () => {
    const csv = toCsv([{ de: 'ja; nein', gj: 'po', st: 'po', to: 'po', pos: 'partikel', topic: 'X' }]);
    expect(csv).toContain('"ja; nein"');
  });
  it('kann für eigene Wörter Beispiel und Notiz mitschreiben', () => {
    const csv = toCsv(
      [
        {
          de: 'Haus',
          gj: 'shpi',
          st: 'shtëpi',
          to: 'shtëpi',
          pos: 'nomen',
          topic: 'Eigene Wörter',
          example: { de: 'Mein Haus.', gj: 'Shpia jem.', st: 'Shtëpia ime.', to: 'Shtëpia ime.' },
          note: 'Notiz',
        },
      ],
      { full: true },
    );
    const lines = csv.slice(1).trim().split('\r\n');
    expect(lines[0].split(';')).toHaveLength(11);
    expect(lines[1]).toBe('Haus;shpi;shtëpi;shtëpi;Nomen;Eigene Wörter;Mein Haus.;Shpia jem.;Shtëpia ime.;Shtëpia ime.;Notiz');
  });
  it('lässt sich wieder einlesen (Rundreise)', () => {
    const csv = toCsv([{ de: 'Tee', gj: 'çaj', st: 'çaj', to: 'çaj', pos: 'nomen', topic: 'Essen' }]);
    const r = parseWordsCsv(csv, { topics, defaultTopicId: 'eigene' });
    expect(r.fileErrors).toEqual([]);
    expect(r.rows[0].errors).toEqual([]);
    expect(r.rows[0].draft).toMatchObject({ de: 'Tee', gj: 'çaj', pos: 'nomen', topicId: 'essen' });
  });
});

describe('parseWordsCsv', () => {
  it('liest die Vorlage ohne Fehler', () => {
    const r = parseWordsCsv(TEMPLATE_CSV, { topics, defaultTopicId: 'eigene' });
    expect(r.fileErrors).toEqual([]);
    expect(r.delimiter).toBe(';');
    expect(r.rows).toHaveLength(2);
    expect(r.rows.every((x) => x.errors.length === 0)).toBe(true);
    expect(r.rows[0].draft.topicId).toBe('begruessung');
    expect(r.rows[0].draft.exGj).toBe('Tung, qysh je?');
    expect(r.rows[1].draft.topicId).toBe('eigene');
    expect(r.rows[0].line).toBe(2);
  });
  it('ist identisch mit docs/vorlage-woerter.csv', () => {
    const file = readFileSync(join(__dirname, '../../../../docs/vorlage-woerter.csv'), 'utf8');
    expect(file).toBe(TEMPLATE_CSV);
  });
  it('erkennt Komma als Trennzeichen und Spalten in anderer Reihenfolge', () => {
    const r = parseWordsCsv('Tosk,Deutsch,Standard,Gjakova\nshtëpi,Haus,shtëpi,shpi\n', { defaultTopicId: 'eigene' });
    expect(r.delimiter).toBe(',');
    expect(r.rows[0].draft).toMatchObject({ de: 'Haus', gj: 'shpi', st: 'shtëpi', to: 'shtëpi' });
    expect(r.rows[0].warnings[0]).toContain('Keine Wortart');
  });
  it('meldet fehlende Pflichtspalten', () => {
    const r = parseWordsCsv('Deutsch;Gjakova;Standard\nHaus;shpi;shtëpi\n', { defaultTopicId: 'eigene' });
    expect(r.rows).toEqual([]);
    expect(r.fileErrors[0]).toContain('„Tosk“');
  });
  it('meldet leere Pflichtfelder, unbekannte Wortart und halbe Beispielsätze mit Zeilennummer', () => {
    const text = [
      'Deutsch;Gjakova;Standard;Tosk;Wortart;Thema;Beispiel_Deutsch',
      'Haus;shpi;shtëpi;;Nomen;;',
      '',
      'gehen;me shku;të shkosh;të vesh;Tunwörter;;',
      'Brot;buk;bukë;bukë;Nomen;;Das Brot.',
    ].join('\n');
    const r = parseWordsCsv(text, { defaultTopicId: 'eigene' });
    expect(r.rows.map((x) => x.line)).toEqual([2, 4, 5]);
    expect(r.rows[0].errors).toEqual(['Tosk fehlt.']);
    expect(r.rows[1].errors[0]).toContain('Wortart „Tunwörter“');
    expect(r.rows[2].errors[0]).toContain('Beispielsatz unvollständig');
  });
  it('ordnet unbekannte Themen dem Standard-Thema zu, mit Hinweis', () => {
    const r = parseWordsCsv('Deutsch;Gjakova;Standard;Tosk;Thema\nHaus;shpi;shtëpi;shtëpi;Wohnen\n', {
      topics,
      defaultTopicId: 'essen',
    });
    expect(r.rows[0].draft.topicId).toBe('essen');
    expect(r.rows[0].warnings.join(' ')).toContain('Wohnen');
  });
  it('meldet eine leere Datei', () => {
    expect(parseWordsCsv('', { defaultTopicId: 'x' }).fileErrors[0]).toContain('leer');
    expect(parseWordsCsv('Deutsch;Gjakova;Standard;Tosk\n', { defaultTopicId: 'x' }).fileErrors[0]).toContain('keine Wörter');
  });
});

describe('matchTopic', () => {
  it('findet Themen über ID, deutschen oder albanischen Titel', () => {
    expect(matchTopic('Begrüßung', topics)).toBe('begruessung');
    expect(matchTopic('begruessung', topics)).toBe('begruessung');
    expect(matchTopic('Pershendetja', topics)).toBe('begruessung');
    expect(matchTopic('Wetter', topics)).toBeUndefined();
  });
});

describe('decodeCsvBytes', () => {
  it('erkennt UTF-8', () => {
    const r = decodeCsvBytes(new TextEncoder().encode('çaj;bukë'));
    expect(r).toEqual({ text: 'çaj;bukë', encoding: 'utf-8' });
  });
  it('fällt bei Excel-Dateien auf Windows-1252 zurück', () => {
    const bytes = new Uint8Array([0xe7, 0x61, 0x6a, 0x3b, 0x62, 0x75, 0x6b, 0xeb]); // çaj;bukë in Windows-1252
    expect(decodeCsvBytes(bytes)).toEqual({ text: 'çaj;bukë', encoding: 'windows-1252' });
  });
});

describe('parsePos', () => {
  it('versteht verschiedene Schreibweisen', () => {
    expect(parsePos('Präposition')).toBe('praeposition');
    expect(parsePos('Adj.')).toBe('adjektiv');
    expect(parsePos('Substantiv')).toBe('nomen');
    expect(parsePos('quatsch')).toBeUndefined();
  });
});

describe('duplicateKey', () => {
  it('ignoriert Groß/Klein, Sonderzeichen und Satzzeichen', () => {
    expect(duplicateKey('Wie geht es dir?', 'Qysh je?')).toBe(duplicateKey('wie geht es dir', 'qysh je'));
    expect(duplicateKey('Tee', 'çaj')).toBe(duplicateKey('Tee', 'caj'));
  });
});
