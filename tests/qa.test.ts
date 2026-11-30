import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import { validateDsaProblemInput } from '../src/services/dsaService';
import { computeDsaAnalytics, shiftDateStr } from '../src/utils/dsaAnalytics';
import { buildFitnessCalendarMonth } from '../src/utils/fitnessAnalytics';
import { computeUnifiedStreakCalendar } from '../src/utils/globalCalendar';
import { computeGlobalAnalytics } from '../src/utils/globalAnalytics';
import { MOTIVATIONAL_QUOTES, pickRandomQuoteFromPool } from '../src/data/quotes';
import { isWithinQuietHours } from '../src/services/notificationService';
import type {
  DsaProblemRecord,
  WorkoutDayRecord,
  WorkoutSessionRecord,
} from '../src/types/levelup';

test('DSA validation rejects invalid title and URL and accepts valid payload', () => {
  const bad = validateDsaProblemInput({
    title: 'A',
    platform: 'LeetCode',
    problem_url: 'javascript:alert(1)',
    topic: 'Arrays',
    difficulty: 'Medium',
    solved_date: '2026-11-30',
    time_spent_minutes: 20,
    notes: '',
    solution_reference: '',
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.title);
  assert.ok(bad.errors.problem_url);

  const good = validateDsaProblemInput({
    title: 'Course Schedule II',
    platform: 'LeetCode',
    problem_url: 'https://leetcode.com/problems/course-schedule-ii/',
    topic: 'Graphs',
    difficulty: 'Medium',
    solved_date: '2026-11-30',
    time_spent_minutes: 25,
    notes: 'Topological sort via Kahn BFS',
    solution_reference: 'O(V+E)',
  });
  assert.equal(good.valid, true);
});

test('DSA streak engine computes current, longest, and 365-day heatmap accurately', () => {
  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'UTC',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());

  const d1 = shiftDateStr(today, -2);
  const d2 = shiftDateStr(today, -1);

  const problems: DsaProblemRecord[] = [
    {
      id: '1',
      user_id: 'u1',
      title: 'Two Sum',
      platform: 'LeetCode',
      problem_url: null,
      topic: 'Arrays',
      difficulty: 'Easy',
      status: 'Solved',
      solved_date: today,
      time_spent_minutes: 15,
      notes: '',
      solution_reference: '',
      solved_at: null,
      created_at: `${today}T10:00:00Z`,
      updated_at: `${today}T10:00:00Z`,
    },
    {
      id: '2',
      user_id: 'u1',
      title: '3Sum',
      platform: 'LeetCode',
      problem_url: null,
      topic: 'Two Pointers',
      difficulty: 'Medium',
      status: 'Solved',
      solved_date: d2,
      time_spent_minutes: 25,
      notes: '',
      solution_reference: '',
      solved_at: null,
      created_at: `${d2}T10:00:00Z`,
      updated_at: `${d2}T10:00:00Z`,
    },
    {
      id: '3',
      user_id: 'u1',
      title: 'Word Ladder',
      platform: 'LeetCode',
      problem_url: null,
      topic: 'Graphs',
      difficulty: 'Hard',
      status: 'Solved',
      solved_date: d1,
      time_spent_minutes: 40,
      notes: '',
      solution_reference: '',
      solved_at: null,
      created_at: `${d1}T10:00:00Z`,
      updated_at: `${d1}T10:00:00Z`,
    },
  ];

  const analytics = computeDsaAnalytics(problems, 1, 'UTC');
  assert.equal(analytics.total, 3);
  assert.equal(analytics.easy, 1);
  assert.equal(analytics.medium, 1);
  assert.equal(analytics.hard, 1);
  assert.equal(analytics.currentStreak, 3);
  assert.equal(analytics.longestStreak, 3);
  assert.equal(analytics.heatmapDays.length, 365);
  assert.equal(analytics.dailyGoalMetToday, true);
});

test('Fitness calendar never marks planned rest days as missed', () => {
  const days: WorkoutDayRecord[] = [
    {
      id: 'd1',
      user_id: 'u1',
      split_id: 's1',
      day_of_week: 1, // Monday
      title: 'Push',
      focus_muscles: 'Chest',
      is_rest_day: false,
      created_at: '',
      updated_at: '',
    },
    {
      id: 'd7',
      user_id: 'u1',
      split_id: 's1',
      day_of_week: 7, // Sunday
      title: 'Recovery and Rest',
      focus_muscles: '',
      is_rest_day: true,
      created_at: '',
      updated_at: '',
    },
  ];

  const sessions: WorkoutSessionRecord[] = [
    {
      id: 's1',
      user_id: 'u1',
      workout_day_id: 'd1',
      session_date: '2026-11-23', // Monday
      workout_name: 'Push',
      duration_minutes: 50,
      exercises_completed: 4,
      exercises_total: 4,
      status: 'Completed',
      notes: '',
      started_at: '',
      completed_at: null,
      created_at: '',
      updated_at: '',
    },
  ];

  const cal = buildFitnessCalendarMonth({
    year: 2026,
    monthIndex: 10, // November
    activeDays: days,
    sessions,
    todayStr: '2026-11-30',
  });

  const nov23 = cal.cells.find((c) => c.date === '2026-11-23');
  const nov29Sunday = cal.cells.find((c) => c.date === '2026-11-29'); // Sunday (rest)
  assert.equal(nov23?.status, 'completed');
  assert.equal(nov29Sunday?.status, 'rest');
});

test('Unified streak calendar evaluates consistency rules correctly', () => {
  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'UTC',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());

  const dsa: DsaProblemRecord[] = [
    {
      id: '1',
      user_id: 'u1',
      title: 'Binary Search',
      platform: 'LeetCode',
      problem_url: null,
      topic: 'Searching',
      difficulty: 'Easy',
      status: 'Solved',
      solved_date: today,
      time_spent_minutes: 15,
      notes: '',
      solution_reference: '',
      solved_at: null,
      created_at: '',
      updated_at: '',
    },
  ];

  const anyPillar = computeUnifiedStreakCalendar({
    dsaProblems: dsa,
    workoutDays: [],
    workoutSessions: [],
    projectTasks: [],
    learningLogs: [],
    reminders: [],
    consistencyRule: 'any_pillar',
    dailyDsaTarget: 4,
    preferredTimezone: 'UTC',
    daySpan: 14,
  });

  const twoPillars = computeUnifiedStreakCalendar({
    dsaProblems: dsa,
    workoutDays: [],
    workoutSessions: [],
    projectTasks: [],
    learningLogs: [],
    reminders: [],
    consistencyRule: 'two_pillars',
    dailyDsaTarget: 4,
    preferredTimezone: 'UTC',
    daySpan: 14,
  });

  assert.equal(anyPillar.currentStreak, 1);
  assert.equal(twoPillars.currentStreak, 0);
  assert.equal(twoPillars.partialDays, 1);
});

test('Global analytics filters accurately across 7d range', () => {
  const report = computeGlobalAnalytics({
    range: '7d',
    todayStr: '2026-11-30',
    customFrom: '',
    customTo: '',
    dsaProblems: [
      {
        id: '1',
        user_id: 'u1',
        title: 'In range',
        platform: 'LeetCode',
        problem_url: null,
        topic: 'Arrays',
        difficulty: 'Easy',
        status: 'Solved',
        solved_date: '2026-11-29',
        time_spent_minutes: 20,
        notes: '',
        solution_reference: '',
        solved_at: null,
        created_at: '',
        updated_at: '',
      },
      {
        id: '2',
        user_id: 'u1',
        title: 'Out of 7d range',
        platform: 'LeetCode',
        problem_url: null,
        topic: 'Arrays',
        difficulty: 'Hard',
        status: 'Solved',
        solved_date: '2026-11-01',
        time_spent_minutes: 20,
        notes: '',
        solution_reference: '',
        solved_at: null,
        created_at: '',
        updated_at: '',
      },
    ],
    workoutSessions: [],
    projects: [],
    projectTasks: [],
    milestones: [],
    skills: [],
    learningLogs: [],
    applications: [],
    prepTasks: [],
    reminders: [],
  });

  assert.equal(report.dsaSolvedInRange, 1);
  assert.equal(report.dsaDifficultyBreakdown.easy, 1);
  assert.equal(report.dsaDifficultyBreakdown.hard, 0);
});

test('Curated quote library has >= 100 quotes and avoids consecutive duplicates', () => {
  assert.ok(MOTIVATIONAL_QUOTES.length >= 100);
  const first = MOTIVATIONAL_QUOTES[0];
  for (let i = 0; i < 25; i += 1) {
    const next = pickRandomQuoteFromPool(MOTIVATIONAL_QUOTES, first.id);
    assert.notEqual(next.id, first.id);
  }
});

test('Quiet hours handles overnight window accurately', () => {
  const lateNight = new Date(2026, 10, 30, 23, 15, 0);
  const afternoon = new Date(2026, 10, 30, 14, 0, 0);
  assert.equal(isWithinQuietHours(true, '22:30', '07:00', lateNight), true);
  assert.equal(isWithinQuietHours(true, '22:30', '07:00', afternoon), false);
});

test('Security check: frontend src/ never contains service_role credentials', () => {
  const srcRoot = path.resolve(process.cwd(), 'src');
  const walk = (dir: string): string[] => {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    return entries.flatMap((entry) => {
      const full = path.join(dir, entry.name);
      return entry.isDirectory() ? walk(full) : [full];
    });
  };
  const files = walk(srcRoot);
  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    assert.equal(
      content.includes('SUPABASE_SERVICE_ROLE_KEY'),
      false,
      `Found service role reference in ${file}`
    );
  }
});
