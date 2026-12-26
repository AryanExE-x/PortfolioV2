import type { LeetCodeStatsData } from '../data/codingStats';

export interface SubmissionBucket {
  difficulty?: string;
  count?: number;
  submissions?: number;
}

export interface AlfaProfilePayload {
  totalSolved?: number;
  totalQuestions?: number;
  easySolved?: number;
  totalEasy?: number;
  mediumSolved?: number;
  totalMedium?: number;
  hardSolved?: number;
  totalHard?: number;
  ranking?: number;
  totalSubmissions?: SubmissionBucket[];
  submissionCalendar?: Record<string, number> | string;
}

export interface AlfaSolvedPayload {
  solvedProblem?: number;
  easySolved?: number;
  mediumSolved?: number;
  hardSolved?: number;
  totalSubmissionNum?: SubmissionBucket[];
  acSubmissionNum?: SubmissionBucket[];
}

export interface AlfaCalendarPayload {
  streak?: number;
  totalActiveDays?: number;
  submissionCalendar?: Record<string, number> | string;
}

export interface FaisalLeetCodePayload {
  totalSolved?: number;
  totalQuestions?: number;
  easySolved?: number;
  totalEasy?: number;
  mediumSolved?: number;
  totalMedium?: number;
  hardSolved?: number;
  totalHard?: number;
  ranking?: number;
  totalSubmissions?: SubmissionBucket[];
  matchedUserStats?: {
    acSubmissionNum?: SubmissionBucket[];
    totalSubmissionNum?: SubmissionBucket[];
  };
  submissionCalendar?: Record<string, number> | string;
  recentSubmissions?: unknown[];
}

export function parseSubmissionCalendar(raw: unknown): Record<string, number> {
  if (!raw) return {};
  let obj: unknown = raw;
  if (typeof raw === 'string') {
    try {
      obj = JSON.parse(raw);
    } catch {
      return {};
    }
  }
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return {};

  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
    const num = Number(v);
    if (Number.isFinite(Number(k)) && Number.isFinite(num) && num > 0) {
      out[k] = num;
    }
  }
  return out;
}

export function computeCalendarActiveDays(cal: Record<string, number>): number {
  return Object.values(cal).filter((count) => Number(count) > 0).length;
}

export function computeCalendarMaxStreak(cal: Record<string, number>): number {
  const days = Object.entries(cal)
    .filter(([, count]) => Number(count) > 0)
    .map(([ts]) => Math.floor(Number(ts) / 86400))
    .filter((d) => Number.isFinite(d))
    .sort((a, b) => a - b);

  if (!days.length) return 0;

  let best = 1;
  let current = 1;
  for (let i = 1; i < days.length; i++) {
    if (days[i] === days[i - 1]) continue;
    if (days[i] === days[i - 1] + 1) {
      current += 1;
      if (current > best) best = current;
    } else {
      current = 1;
    }
  }
  return best;
}

function findAllBucket(list: SubmissionBucket[] | undefined): SubmissionBucket | undefined {
  if (!Array.isArray(list)) return undefined;
  return list.find((item) => item?.difficulty === 'All');
}

function validPositiveNumber(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : undefined;
}

export function mergeAlfaResponses(
  prev: LeetCodeStatsData,
  parts: {
    profile?: AlfaProfilePayload | null;
    solved?: AlfaSolvedPayload | null;
    calendar?: AlfaCalendarPayload | null;
  }
): LeetCodeStatsData | null {
  const { profile, solved, calendar } = parts;
  if (!profile && !solved && !calendar) return null;

  const calFromCalendar = parseSubmissionCalendar(calendar?.submissionCalendar);
  const calFromProfile = parseSubmissionCalendar(profile?.submissionCalendar);
  const nextCalendar =
    Object.keys(calFromCalendar).length >= Object.keys(calFromProfile).length &&
    Object.keys(calFromCalendar).length > 0
      ? calFromCalendar
      : Object.keys(calFromProfile).length > 0
        ? calFromProfile
        : prev.submissionCalendar;

  const totalAll =
    findAllBucket(solved?.totalSubmissionNum) ?? findAllBucket(profile?.totalSubmissions);
  const acAll = findAllBucket(solved?.acSubmissionNum);

  const hasCalendarUpdate =
    Object.keys(calFromCalendar).length > 0 || Object.keys(calFromProfile).length > 0;
  const derivedActiveDays = hasCalendarUpdate ? computeCalendarActiveDays(nextCalendar) : undefined;
  const derivedStreak = hasCalendarUpdate ? computeCalendarMaxStreak(nextCalendar) : undefined;

  return {
    ...prev,
    totalSolved:
      validPositiveNumber(solved?.solvedProblem) ??
      validPositiveNumber(profile?.totalSolved) ??
      prev.totalSolved,
    totalQuestions: validPositiveNumber(profile?.totalQuestions) || prev.totalQuestions,
    easySolved:
      validPositiveNumber(solved?.easySolved) ??
      validPositiveNumber(profile?.easySolved) ??
      prev.easySolved,
    totalEasy: validPositiveNumber(profile?.totalEasy) || prev.totalEasy,
    mediumSolved:
      validPositiveNumber(solved?.mediumSolved) ??
      validPositiveNumber(profile?.mediumSolved) ??
      prev.mediumSolved,
    totalMedium: validPositiveNumber(profile?.totalMedium) || prev.totalMedium,
    hardSolved:
      validPositiveNumber(solved?.hardSolved) ??
      validPositiveNumber(profile?.hardSolved) ??
      prev.hardSolved,
    totalHard: validPositiveNumber(profile?.totalHard) || prev.totalHard,
    ranking: validPositiveNumber(profile?.ranking) || prev.ranking,
    activeDays:
      validPositiveNumber(calendar?.totalActiveDays) ?? derivedActiveDays ?? prev.activeDays,
    streak:
      validPositiveNumber(calendar?.streak) ??
      (derivedStreak !== undefined ? Math.max(prev.streak, derivedStreak) : prev.streak),
    acceptedSubmissions: validPositiveNumber(acAll?.submissions) ?? prev.acceptedSubmissions,
    totalSubmissions: validPositiveNumber(totalAll?.submissions) ?? prev.totalSubmissions,
    submissionCalendar: nextCalendar,
  };
}

export function mergeFaisalResponse(
  prev: LeetCodeStatsData,
  data: FaisalLeetCodePayload | null
): LeetCodeStatsData | null {
  if (!data || typeof data.totalSolved !== 'number') return null;

  const parsedCal = parseSubmissionCalendar(data.submissionCalendar);
  const hasCal = Object.keys(parsedCal).length > 0;
  const nextCalendar = hasCal ? parsedCal : prev.submissionCalendar;

  const totalAll =
    findAllBucket(data.totalSubmissions) ??
    findAllBucket(data.matchedUserStats?.totalSubmissionNum);
  const acAll = findAllBucket(data.matchedUserStats?.acSubmissionNum);

  return {
    ...prev,
    totalSolved: data.totalSolved,
    totalQuestions: validPositiveNumber(data.totalQuestions) || prev.totalQuestions,
    easySolved: validPositiveNumber(data.easySolved) ?? prev.easySolved,
    totalEasy: validPositiveNumber(data.totalEasy) || prev.totalEasy,
    mediumSolved: validPositiveNumber(data.mediumSolved) ?? prev.mediumSolved,
    totalMedium: validPositiveNumber(data.totalMedium) || prev.totalMedium,
    hardSolved: validPositiveNumber(data.hardSolved) ?? prev.hardSolved,
    totalHard: validPositiveNumber(data.totalHard) || prev.totalHard,
    ranking: validPositiveNumber(data.ranking) || prev.ranking,
    activeDays: hasCal ? computeCalendarActiveDays(nextCalendar) : prev.activeDays,
    streak: hasCal ? Math.max(prev.streak, computeCalendarMaxStreak(nextCalendar)) : prev.streak,
    acceptedSubmissions: validPositiveNumber(acAll?.submissions) ?? prev.acceptedSubmissions,
    totalSubmissions: validPositiveNumber(totalAll?.submissions) ?? prev.totalSubmissions,
    submissionCalendar: nextCalendar,
  };
}

export function shouldUseCachedLeetCode(
  cached: LeetCodeStatsData | null,
  baseline: LeetCodeStatsData
): cached is LeetCodeStatsData {
  if (!cached || typeof cached.totalSolved !== 'number') return false;
  if (cached.username !== baseline.username) return false;
  const cachedDays = Object.keys(cached.submissionCalendar || {}).length;
  const baseDays = Object.keys(baseline.submissionCalendar || {}).length;
  return cached.totalSolved >= baseline.totalSolved && cachedDays >= baseDays;
}
