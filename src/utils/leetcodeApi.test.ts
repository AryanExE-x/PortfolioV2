import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeCalendarActiveDays,
  computeCalendarMaxStreak,
  mergeAlfaResponses,
  mergeFaisalResponse,
  parseSubmissionCalendar,
  shouldUseCachedLeetCode,
} from './leetcodeApi';
import { INITIAL_LEETCODE_STATS } from '../data/codingStats';

test('parseSubmissionCalendar handles JSON strings, objects, and invalid values', () => {
  assert.deepEqual(parseSubmissionCalendar('{"1700000000":3,"1700086400":0}'), {
    '1700000000': 3,
  });
  assert.deepEqual(parseSubmissionCalendar({ '1700000000': 2 }), { '1700000000': 2 });
  assert.deepEqual(parseSubmissionCalendar('not-json'), {});
  assert.deepEqual(parseSubmissionCalendar(null), {});
});

test('computeCalendarActiveDays and computeCalendarMaxStreak derive accurate stats', () => {
  const cal = {
    [String(100 * 86400)]: 2,
    [String(101 * 86400)]: 4,
    [String(102 * 86400)]: 1,
    [String(105 * 86400)]: 3,
  };
  assert.equal(computeCalendarActiveDays(cal), 4);
  assert.equal(computeCalendarMaxStreak(cal), 3);
});

test('mergeAlfaResponses updates solved counts, acceptance, active days, streak, rank, and calendar', () => {
  const merged = mergeAlfaResponses(INITIAL_LEETCODE_STATS, {
    profile: {
      totalSolved: 104,
      totalQuestions: 4152,
      easySolved: 55,
      totalEasy: 982,
      mediumSolved: 43,
      totalMedium: 2166,
      hardSolved: 6,
      totalHard: 1004,
      ranking: 1709121,
      totalSubmissions: [{ difficulty: 'All', count: 109, submissions: 408 }],
    },
    solved: {
      solvedProblem: 104,
      easySolved: 55,
      mediumSolved: 43,
      hardSolved: 6,
      totalSubmissionNum: [{ difficulty: 'All', count: 109, submissions: 408 }],
      acSubmissionNum: [{ difficulty: 'All', count: 104, submissions: 261 }],
    },
    calendar: {
      streak: 80,
      totalActiveDays: 103,
      submissionCalendar: JSON.stringify({
        [String(20000 * 86400)]: 5,
        [String(20001 * 86400)]: 2,
      }),
    },
  });

  assert.ok(merged);
  assert.equal(merged.totalSolved, 104);
  assert.equal(merged.easySolved, 55);
  assert.equal(merged.ranking, 1709121);
  assert.equal(merged.activeDays, 103);
  assert.equal(merged.streak, 80);
  assert.equal(merged.acceptedSubmissions, 261);
  assert.equal(merged.totalSubmissions, 408);
});

test('mergeFaisalResponse ignores invalid payloads and updates activeDays & acceptance when valid', () => {
  assert.equal(mergeFaisalResponse(INITIAL_LEETCODE_STATS, null), null);
  const merged = mergeFaisalResponse(INITIAL_LEETCODE_STATS, {
    totalSolved: 110,
    easySolved: 58,
    mediumSolved: 46,
    hardSolved: 6,
    ranking: 1500000,
    totalSubmissions: [{ difficulty: 'All', submissions: 430 }],
    matchedUserStats: { acSubmissionNum: [{ difficulty: 'All', submissions: 275 }] },
    submissionCalendar: {
      [String(20000 * 86400)]: 3,
      [String(20001 * 86400)]: 1,
    },
  });
  assert.ok(merged);
  assert.equal(merged.totalSolved, 110);
  assert.equal(merged.acceptedSubmissions, 275);
  assert.equal(merged.totalSubmissions, 430);
  assert.equal(merged.activeDays, 2);
});

test('shouldUseCachedLeetCode rejects stale or mismatched cache snapshots', () => {
  const stale = { ...INITIAL_LEETCODE_STATS, totalSolved: INITIAL_LEETCODE_STATS.totalSolved - 5 };
  assert.equal(shouldUseCachedLeetCode(stale, INITIAL_LEETCODE_STATS), false);
  const wrongUser = { ...INITIAL_LEETCODE_STATS, username: 'someoneelse' };
  assert.equal(shouldUseCachedLeetCode(wrongUser, INITIAL_LEETCODE_STATS), false);
  assert.equal(shouldUseCachedLeetCode(INITIAL_LEETCODE_STATS, INITIAL_LEETCODE_STATS), true);
});
