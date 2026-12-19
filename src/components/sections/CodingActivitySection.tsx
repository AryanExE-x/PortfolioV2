import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { ThemeMode } from '../../types/portfolio';
import {
  GITHUB_USERNAME,
  INITIAL_GITHUB_ACTIVITY,
  INITIAL_LEETCODE_STATS,
  LEETCODE_USERNAME,
  type GitHubActivityData,
  type GitHubDay,
  type LeetCodeStatsData,
} from '../../data/codingStats';
import {
  buildLeetCodeSeries,
  computeAcceptanceRate,
  formatCompactRank,
  formatReadableDate,
  groupContributionsByWeek,
} from '../../utils/activityHelpers';

interface CodingActivitySectionProps {
  theme: ThemeMode;
}

const DARK_EMPTY = '#16181f';
const LIGHT_EMPTY = '#eef1f6';
const LEGEND_COUNTS = [0, 2, 4, 7, 20] as const;

function getContributionTileColor(count: number, theme: ThemeMode): string {
  if (count <= 0) return theme === 'dark' ? DARK_EMPTY : LIGHT_EMPTY;

  let alpha: number;
  if (count <= 3) {
    alpha = 0.15 + (count - 1) * 0.09; // 1 → 0.15, 2 → 0.24, 3 → 0.33
  } else {
    // Brighter step past 3 contributions, smoothly increasing opacity per contribution
    alpha = Math.min(1, 0.48 + 0.52 * (1 - Math.exp(-(count - 3) / 7)));
  }

  const rgb = theme === 'dark' ? '244, 246, 250' : '15, 23, 42';
  return `rgba(${rgb}, ${alpha.toFixed(3)})`;
}

export function CodingActivitySection({ theme }: CodingActivitySectionProps) {
  const [github, setGithub] = useState<GitHubActivityData>(INITIAL_GITHUB_ACTIVITY);
  const [leetcode, setLeetcode] = useState<LeetCodeStatsData>(INITIAL_LEETCODE_STATS);
  const [hoveredDay, setHoveredDay] = useState<GitHubDay | null>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const githubScrollRef = useRef<HTMLDivElement | null>(null);
  const userScrolledGithubRef = useRef(false);

  // Silently refresh real public stats in the background
  useEffect(() => {
    const controller = new AbortController();

    fetch(`https://github-contributions-api.jogruber.de/v4/${GITHUB_USERNAME}?y=last`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data?.contributions?.length) return;
        const total =
          typeof data?.total?.lastYear === 'number'
            ? data.total.lastYear
            : data.contributions.reduce((acc: number, d: GitHubDay) => acc + (d.count || 0), 0);
        setGithub({
          username: GITHUB_USERNAME,
          totalLastYear: total,
          contributions: data.contributions,
        });
      })
      .catch(() => {
        // Keep real snapshot on network errors
      });

    fetch(`https://leetcode-api-faisalshohag.vercel.app/${LEETCODE_USERNAME}`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (typeof data?.totalSolved !== 'number') return;
        const acAll = Array.isArray(data?.totalSubmissions)
          ? data.totalSubmissions.find((s: { difficulty?: string }) => s.difficulty === 'All')
          : null;
        setLeetcode((prev) => ({
          ...prev,
          totalSolved: data.totalSolved,
          totalQuestions: data.totalQuestions || prev.totalQuestions,
          easySolved: data.easySolved ?? prev.easySolved,
          totalEasy: data.totalEasy || prev.totalEasy,
          mediumSolved: data.mediumSolved ?? prev.mediumSolved,
          totalMedium: data.totalMedium || prev.totalMedium,
          hardSolved: data.hardSolved ?? prev.hardSolved,
          totalHard: data.totalHard || prev.totalHard,
          ranking: data.ranking || prev.ranking,
          submissionCalendar:
            data.submissionCalendar && Object.keys(data.submissionCalendar).length > 0
              ? data.submissionCalendar
              : prev.submissionCalendar,
          totalSubmissions:
            typeof acAll?.submissions === 'number' ? acAll.submissions : prev.totalSubmissions,
        }));
      })
      .catch(() => {
        // Keep real snapshot on network errors
      });

    return () => controller.abort();
  }, []);

  const weeks = useMemo(
    () => groupContributionsByWeek(github.contributions),
    [github.contributions]
  );

  // Start the GitHub heatmap scrolled to the most recent month on narrow screens
  useLayoutEffect(() => {
    const el = githubScrollRef.current;
    if (!el || userScrolledGithubRef.current) return;
    if (el.scrollWidth > el.clientWidth) {
      el.scrollLeft = el.scrollWidth - el.clientWidth;
    }
  }, [weeks]);

  useEffect(() => {
    const onResize = () => {
      const el = githubScrollRef.current;
      if (!el || userScrolledGithubRef.current) return;
      if (el.scrollWidth > el.clientWidth) {
        el.scrollLeft = el.scrollWidth - el.clientWidth;
      }
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const lcSeries = useMemo(
    () => buildLeetCodeSeries(leetcode.submissionCalendar),
    [leetcode.submissionCalendar]
  );

  const acceptanceRate = computeAcceptanceRate(
    leetcode.acceptedSubmissions,
    leetcode.totalSubmissions
  );

  // Build crisp SVG area sparkline paths for LeetCode cumulative submissions
  const graph = useMemo(() => {
    const W = 720;
    const H = 104;
    const padX = 6;
    const padTop = 18;
    const padBot = 10;

    if (!lcSeries.length) {
      return { W, H, linePath: '', areaPath: '', points: [] as Array<{ x: number; y: number }> };
    }

    const maxVal = Math.max(1, lcSeries[lcSeries.length - 1].cumulative);
    const span = Math.max(1, lcSeries.length - 1);

    const points = lcSeries.map((pt, i) => ({
      x: padX + (i / span) * (W - padX * 2),
      y: padTop + (1 - pt.cumulative / maxVal) * (H - padTop - padBot),
    }));

    const linePath = points
      .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
      .join(' ');
    const areaPath = `${linePath} L${points[points.length - 1].x.toFixed(1)},${(H - padBot).toFixed(1)} L${points[0].x.toFixed(1)},${(H - padBot).toFixed(1)} Z`;

    return { W, H, linePath, areaPath, points };
  }, [lcSeries]);

  const activePoint =
    hoveredIdx !== null && lcSeries[hoveredIdx]
      ? { data: lcSeries[hoveredIdx], coord: graph.points[hoveredIdx] }
      : lcSeries.length > 0
        ? { data: lcSeries[lcSeries.length - 1], coord: graph.points[graph.points.length - 1] }
        : null;

  const difficulties = [
    { label: 'EASY', solved: leetcode.easySolved, total: leetcode.totalEasy },
    { label: 'MEDIUM', solved: leetcode.mediumSolved, total: leetcode.totalMedium },
    { label: 'HARD', solved: leetcode.hardSolved, total: leetcode.totalHard },
  ];

  return (
    <>
      {/* GitHub Activity Section */}
      <section id="github-activity" className="px-5 sm:px-10 py-12 scroll-mt-20">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-6">
          <h2
            className="font-display text-[22px] sm:text-[24px] font-semibold tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            GitHub Activity
          </h2>
          <a
            href={`https://github.com/${github.username}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[13px] font-mono-tabular transition-colors hover:text-[var(--text-primary)]"
            style={{ color: 'var(--text-muted)' }}
          >
            {github.totalLastYear.toLocaleString('en-US')} GitHub activities in the last year
          </a>
        </div>

        <div
          ref={githubScrollRef}
          className="overflow-x-auto pb-1 -mx-1 px-1"
          onTouchStart={() => {
            userScrolledGithubRef.current = true;
          }}
          onPointerDown={() => {
            userScrolledGithubRef.current = true;
          }}
          onWheel={() => {
            userScrolledGithubRef.current = true;
          }}
        >
          <div className="min-w-[680px]">
            {/* Month labels */}
            <div
              className="grid gap-[3px] mb-2 text-[11px] font-medium"
              style={{
                gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))`,
                color: 'var(--text-muted)',
              }}
            >
              {weeks.map((week, idx) => (
                <div key={`m-${idx}`} className="relative h-4 overflow-visible">
                  {week.monthLabel && (
                    <span className="absolute left-0 top-0 whitespace-nowrap leading-none">
                      {week.monthLabel}
                    </span>
                  )}
                </div>
              ))}
            </div>

            {/* Contribution matrix */}
            <div
              className="grid gap-[3px]"
              style={{
                gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))`,
              }}
              onMouseLeave={() => setHoveredDay(null)}
              onMouseOver={(e) => {
                const target = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-gh-date]');
                if (!target) return;
                const d = target.dataset.ghDate;
                const c = Number(target.dataset.ghCount ?? '0');
                const l = Number(target.dataset.ghLevel ?? '0') as 0 | 1 | 2 | 3 | 4;
                if (d && hoveredDay?.date !== d) {
                  setHoveredDay({ date: d, count: c, level: l });
                }
              }}
              role="img"
              aria-label={`GitHub contribution graph for ${github.username} showing ${github.totalLastYear} activities in the last year`}
            >
              {weeks.map((week, wIdx) => (
                <div key={`w-${wIdx}`} className="grid grid-rows-7 gap-[3px]">
                  {week.days.map((day, dIdx) => {
                    if (!day) {
                      return <span key={`e-${wIdx}-${dIdx}`} className="block aspect-square" />;
                    }
                    const isHovered = hoveredDay?.date === day.date;
                    return (
                      <div
                        key={day.date}
                        data-gh-date={day.date}
                        data-gh-count={day.count}
                        data-gh-level={day.level}
                        title={`${day.count} ${day.count === 1 ? 'contribution' : 'contributions'} on ${formatReadableDate(day.date)}`}
                        className="block w-full aspect-square rounded-[2.5px]"
                        style={{
                          backgroundColor: getContributionTileColor(day.count, theme),
                          boxShadow: isHovered
                            ? theme === 'dark'
                              ? '0 0 0 1px rgba(255,255,255,0.75)'
                              : '0 0 0 1px rgba(15,23,42,0.55)'
                            : undefined,
                        }}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer legend + hover readout */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[12px]">
          <span style={{ color: 'var(--text-muted)' }}>
            {hoveredDay ? (
              <span>
                <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {hoveredDay.count} {hoveredDay.count === 1 ? 'contribution' : 'contributions'}
                </span>{' '}
                on {formatReadableDate(hoveredDay.date)}
              </span>
            ) : (
              'Less active'
            )}
          </span>

          <div className="inline-flex items-center gap-1.5" style={{ color: 'var(--text-muted)' }}>
            {LEGEND_COUNTS.map((sampleCount, idx) => (
              <span
                key={`legend-${idx}`}
                className="w-2.5 h-2.5 rounded-[2.5px] inline-block"
                style={{ backgroundColor: getContributionTileColor(sampleCount, theme) }}
                aria-hidden="true"
              />
            ))}
            <span className="ml-1">More active</span>
          </div>
        </div>
      </section>

      <div
        className="mx-5 sm:mx-10 border-t"
        style={{ borderColor: 'var(--border-hairline)' }}
      />

      {/* DSA & Competitive Programming (LeetCode only) */}
      <section id="dsa" className="px-5 sm:px-10 py-12 scroll-mt-20">
        <h2
          className="font-display text-[22px] sm:text-[24px] font-semibold tracking-tight mb-6"
          style={{ color: 'var(--text-primary)' }}
        >
          DSA &amp; Competitive Programming
        </h2>

        <div
          className="rounded-2xl border p-5 sm:p-7"
          style={{
            backgroundColor: theme === 'dark' ? '#090a0d' : '#f8f9fc',
            borderColor: 'var(--border-hairline)',
          }}
        >
          {/* Card header */}
          <div className="flex items-center justify-between gap-3 pb-5 border-b" style={{ borderColor: 'var(--border-hairline)' }}>
            <h3
              className="font-display text-[17px] sm:text-[18px] font-semibold tracking-tight"
              style={{ color: 'var(--text-primary)' }}
            >
              LeetCode
            </h3>
            <a
              href={leetcode.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[13px] font-medium transition-colors hover:text-[var(--text-primary)] whitespace-nowrap"
              style={{ color: 'var(--text-muted)' }}
            >
              <span>@{leetcode.username}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* 4-column stat strip */}
          <div
            className="grid grid-cols-2 sm:grid-cols-4 border-b"
            style={{ borderColor: 'var(--border-hairline)' }}
          >
            {[
              { value: String(leetcode.totalSolved), label: 'SOLVED' },
              { value: `${leetcode.streak}d`, label: 'MAX STREAK' },
              { value: String(leetcode.activeDays), label: 'ACTIVE DAYS' },
              { value: acceptanceRate, label: 'ACCEPTANCE', title: `Global rank ${formatCompactRank(leetcode.ranking)}` },
            ].map((stat, idx) => (
              <div
                key={stat.label}
                title={stat.title}
                className={`py-4 sm:py-5 ${idx > 0 ? 'sm:pl-5 sm:border-l' : ''} ${
                  idx % 2 === 1 ? 'pl-5 border-l sm:pl-5' : ''
                } ${idx >= 2 ? 'border-t sm:border-t-0' : ''}`}
                style={{ borderColor: 'var(--border-hairline)' }}
              >
                <p
                  className="font-display text-[22px] sm:text-[24px] font-semibold tracking-tight font-mono-tabular leading-none"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {stat.value}
                </p>
                <p
                  className="mt-1.5 text-[10.5px] font-medium tracking-[0.08em] uppercase"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {stat.label}
                </p>
              </div>
            ))}
          </div>

          {/* Easy / Medium / Hard progress bars */}
          <div className="py-5 space-y-3.5 border-b" style={{ borderColor: 'var(--border-hairline)' }}>
            {difficulties.map((d) => {
              const pct = d.total > 0 ? Math.min(100, (d.solved / d.total) * 100) : 0;
              return (
                <div key={d.label} className="grid grid-cols-[64px_1fr_88px] sm:grid-cols-[74px_1fr_98px] items-center gap-3 sm:gap-4">
                  <span
                    className="text-[11px] font-medium tracking-[0.08em]"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {d.label}
                  </span>
                  <div
                    className="h-[5px] w-full rounded-full overflow-hidden"
                    style={{
                      backgroundColor: theme === 'dark' ? '#1c1f26' : '#e2e6ee',
                    }}
                  >
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.max(pct, d.solved > 0 ? 1.5 : 0)}%`,
                        backgroundColor: theme === 'dark' ? '#f3f4f6' : '#111827',
                      }}
                    />
                  </div>
                  <p className="text-right text-[12.5px] font-mono-tabular whitespace-nowrap">
                    <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {d.solved}
                    </span>
                    <span style={{ color: 'var(--text-muted)' }}>
                      {' '}
                      / {d.total.toLocaleString('en-US')}
                    </span>
                  </p>
                </div>
              );
            })}
          </div>

          {/* Cumulative submission activity graph */}
          <div className="pt-5">
            <div className="relative">
              <svg
                viewBox={`0 0 ${graph.W} ${graph.H}`}
                className="w-full h-[108px] overflow-visible block"
                onMouseLeave={() => setHoveredIdx(null)}
                role="img"
                aria-label={`LeetCode submission progress graph for ${leetcode.username}`}
              >
                <defs>
                  <linearGradient id={`lcAreaGrad-${theme}`} x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="0%"
                      stopColor={theme === 'dark' ? '#f3f4f6' : '#0f172a'}
                      stopOpacity={theme === 'dark' ? 0.16 : 0.12}
                    />
                    <stop
                      offset="100%"
                      stopColor={theme === 'dark' ? '#f3f4f6' : '#0f172a'}
                      stopOpacity={0.01}
                    />
                  </linearGradient>
                </defs>

                {graph.areaPath && (
                  <path d={graph.areaPath} fill={`url(#lcAreaGrad-${theme})`} />
                )}
                {graph.linePath && (
                  <path
                    d={graph.linePath}
                    fill="none"
                    stroke={theme === 'dark' ? '#e5e7eb' : '#111827'}
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                )}

                {/* Invisible hit columns for smooth hover */}
                {graph.points.map((pt, idx) => {
                  const colW = graph.W / Math.max(1, graph.points.length);
                  return (
                    <rect
                      key={`hit-${idx}`}
                      x={pt.x - colW / 2}
                      y={0}
                      width={colW}
                      height={graph.H}
                      fill="transparent"
                      onMouseEnter={() => setHoveredIdx(idx)}
                    />
                  );
                })}

                {activePoint?.coord && (
                  <circle
                    cx={activePoint.coord.x}
                    cy={activePoint.coord.y}
                    r="4.2"
                    fill={theme === 'dark' ? '#f8fafc' : '#0f172a'}
                    stroke={theme === 'dark' ? '#090a0d' : '#f8f9fc'}
                    strokeWidth="1.8"
                  />
                )}
              </svg>
            </div>

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] uppercase tracking-[0.07em]" style={{ color: 'var(--text-muted)' }}>
              <span>
                {activePoint
                  ? hoveredIdx !== null
                    ? `${activePoint.data.label} · ${activePoint.data.count} submissions (${activePoint.data.cumulative} total)`
                    : `${activePoint.data.cumulative} SUBMISSIONS ACROSS ACTIVE WEEKS`
                  : 'SUBMISSIONS ACROSS ACTIVE WEEKS'}
              </span>
              <span className="font-mono-tabular">
                GLOBAL RANK {formatCompactRank(leetcode.ranking)}
              </span>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
