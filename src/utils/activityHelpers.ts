import type { GitHubDay } from '../data/codingStats';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export interface WeekColumn {
  days: Array<GitHubDay | null>;
  monthLabel: string | null;
}

/**
 * Groups an ordered list of GitHub contributions into Sunday-to-Saturday week columns
 * and places clean, non-overlapping month labels along the top row.
 */
export function groupContributionsByWeek(contributions: GitHubDay[]): WeekColumn[] {
  if (!contributions.length) return [];

  const sorted = [...contributions].sort((a, b) => a.date.localeCompare(b.date));
  const firstDate = new Date(`${sorted[0].date}T00:00:00Z`);
  const leadPad = firstDate.getUTCDay();

  const padded: Array<GitHubDay | null> = [
    ...Array.from({ length: leadPad }, () => null),
    ...sorted,
  ];

  const weeks: WeekColumn[] = [];
  for (let i = 0; i < padded.length; i += 7) {
    const slice = padded.slice(i, i + 7);
    while (slice.length < 7) slice.push(null);
    weeks.push({ days: slice, monthLabel: null });
  }

  let lastLabeledMonth = -1;
  let lastLabelCol = -3;

  weeks.forEach((week, colIdx) => {
    const firstReal = week.days.find((d) => d !== null);
    if (!firstReal) return;
    const m = Number(firstReal.date.slice(5, 7)) - 1;
    // Allow repeating the starting month at the far right edge (e.g., Dec ... Dec)
    const isMonthChange = m !== lastLabeledMonth;
    const isFarEnough = colIdx - lastLabelCol >= 3;
    if (isMonthChange && (isFarEnough || colIdx === 0 || colIdx === weeks.length - 1)) {
      week.monthLabel = MONTHS[m] ?? null;
      lastLabeledMonth = m;
      lastLabelCol = colIdx;
    }
  });

  return weeks;
}

export interface LeetCodePoint {
  date: string;
  label: string;
  count: number;
  cumulative: number;
}

/**
 * Converts LeetCode's unix-timestamp submissionCalendar into a chronological
 * time-series spanning the active range, filling empty weeks softly so the
 * area graph stays smooth and accurate.
 */
export function buildLeetCodeSeries(
  submissionCalendar: Record<string, number>
): LeetCodePoint[] {
  const entries = Object.entries(submissionCalendar)
    .map(([ts, count]) => ({ ts: Number(ts), count: Number(count) }))
    .filter((e) => Number.isFinite(e.ts) && e.ts > 0 && Number.isFinite(e.count) && e.count >= 0)
    .sort((a, b) => a.ts - b.ts);

  if (!entries.length) return [];

  // Aggregate into 7-day buckets from first active date through latest active date
  const firstDayMs = entries[0].ts * 1000;
  const lastDayMs = entries[entries.length - 1].ts * 1000;
  const weekMs = 7 * 24 * 60 * 60 * 1000;
  const totalBuckets = Math.max(1, Math.min(24, Math.ceil((lastDayMs - firstDayMs) / weekMs) + 1));

  const bucketCounts = new Array<number>(totalBuckets).fill(0);
  for (const entry of entries) {
    const idx = Math.min(
      totalBuckets - 1,
      Math.max(0, Math.floor((entry.ts * 1000 - firstDayMs) / weekMs))
    );
    bucketCounts[idx] += entry.count;
  }

  let running = 0;
  return bucketCounts.map((count, idx) => {
    running += count;
    const d = new Date(firstDayMs + idx * weekMs);
    const iso = d.toISOString().slice(0, 10);
    const label = `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`;
    return {
      date: iso,
      label,
      count,
      cumulative: running,
    };
  });
}

export function computeAcceptanceRate(accepted: number, total: number): string {
  if (!total || total <= 0) return '0%';
  return `${((accepted / total) * 100).toFixed(1)}%`;
}

export function formatCompactRank(rank: number): string {
  if (!rank || rank <= 0) return '—';
  if (rank >= 1_000_000) return `#${(rank / 1_000_000).toFixed(2)}M`;
  if (rank >= 10_000) return `#${Math.round(rank / 1000)}k`;
  return `#${rank.toLocaleString('en-US')}`;
}

export function formatReadableDate(iso: string): string {
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  const year = parts[0];
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  return `${MONTHS[monthIdx] ?? parts[1]} ${day}, ${year}`;
}
