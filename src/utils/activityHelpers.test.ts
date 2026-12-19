import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildLeetCodeSeries,
  computeAcceptanceRate,
  formatCompactRank,
  groupContributionsByWeek,
} from './activityHelpers';

test('groupContributionsByWeek aligns days into 7-row columns with month labels', () => {
  const days = Array.from({ length: 70 }, (_, i) => {
    const d = new Date(Date.UTC(2026, 0, 1 + i));
    return {
      date: d.toISOString().slice(0, 10),
      count: i % 5,
      level: (i % 5) as 0 | 1 | 2 | 3 | 4,
    };
  });

  const weeks = groupContributionsByWeek(days);
  assert.ok(weeks.length >= 10);
  for (const w of weeks) {
    assert.equal(w.days.length, 7);
  }
  const labels = weeks.map((w) => w.monthLabel).filter(Boolean);
  assert.ok(labels.includes('Jan'));
  assert.ok(labels.includes('Feb'));
});

test('buildLeetCodeSeries accumulates weekly submission counts chronologically', () => {
  const t0 = Math.floor(Date.UTC(2026, 7, 1) / 1000);
  const t1 = Math.floor(Date.UTC(2026, 7, 8) / 1000);
  const t2 = Math.floor(Date.UTC(2026, 7, 15) / 1000);

  const series = buildLeetCodeSeries({
    [String(t2)]: 4,
    [String(t0)]: 6,
    [String(t1)]: 10,
  });

  assert.equal(series.length, 3);
  assert.equal(series[0].count, 6);
  assert.equal(series[0].cumulative, 6);
  assert.equal(series[1].cumulative, 16);
  assert.equal(series[2].cumulative, 20);
});

test('computeAcceptanceRate and formatCompactRank format metrics cleanly', () => {
  assert.equal(computeAcceptanceRate(241, 378), '63.8%');
  assert.equal(computeAcceptanceRate(0, 0), '0%');
  assert.equal(formatCompactRank(1837310), '#1.84M');
  assert.equal(formatCompactRank(45200), '#45k');
  assert.equal(formatCompactRank(842), '#842');
});
