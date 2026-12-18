import { describe, expect, it } from 'vitest';
import { midPoint, NODE, nodePoint, nodeX, PATH_W, pathD, pathHeight, STEP } from './geometry';

describe('Pfad-Geometrie', () => {
  it('hält alle Knoten innerhalb der Spalte, mit Platz für das Etikett rechts', () => {
    for (let i = 0; i < 60; i++) {
      const x = nodeX(i);
      expect(x - NODE / 2).toBeGreaterThanOrEqual(0);
      expect(x + NODE / 2 + 12 + 140).toBeLessThanOrEqual(PATH_W + 40);
    }
  });

  it('ordnet Knoten untereinander mit festem Abstand an', () => {
    expect(nodePoint(3).y - nodePoint(2).y).toBe(STEP);
  });

  it('liegt der Mittelpunkt zwischen zwei Knoten', () => {
    const a = nodePoint(1);
    const b = nodePoint(2);
    const m = midPoint(1);
    expect(m.y).toBe(Math.round((a.y + b.y) / 2));
    expect(m.x).toBeGreaterThanOrEqual(Math.min(a.x, b.x));
    expect(m.x).toBeLessThanOrEqual(Math.max(a.x, b.x));
  });

  it('baut einen Pfad erst ab zwei Knoten', () => {
    expect(pathD(0)).toBe('');
    expect(pathD(1)).toBe('');
    expect(pathD(3).match(/C/g)).toHaveLength(2);
  });

  it('wächst die Höhe mit der Anzahl der Themen', () => {
    expect(pathHeight(4) - pathHeight(3)).toBe(STEP);
  });
});
