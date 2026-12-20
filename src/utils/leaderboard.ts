import type { LevelKey, TeamKey } from '../data/questions';

export type RaceMode = 'steal' | 'simultaneous';

export interface LeaderboardEntry {
  id: string;
  team: TeamKey;
  teamName: string;
  score: number;
  opponentScore: number;
  totalQuestions: number;
  level: LevelKey;
  levelLabel: string;
  mode: RaceMode;
  outcome: 'win' | 'draw';
  playedAt: string;
}

const STORAGE_KEY = 'mekong_quiz_leaderboard_v1';
const MAX_ENTRIES = 15;

const TEAM_NAMES: Record<TeamKey, string> = {
  A: 'ทีมช้างน้อย',
  B: 'ทีมดอกจำปา',
};

function isValidEntry(value: unknown): value is LeaderboardEntry {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === 'string' &&
    (item.team === 'A' || item.team === 'B') &&
    typeof item.teamName === 'string' &&
    typeof item.score === 'number' &&
    typeof item.opponentScore === 'number' &&
    typeof item.totalQuestions === 'number' &&
    (item.level === 'k2' || item.level === 'p34' || item.level === 'p56') &&
    typeof item.levelLabel === 'string' &&
    (item.mode === 'steal' || item.mode === 'simultaneous') &&
    (item.outcome === 'win' || item.outcome === 'draw') &&
    typeof item.playedAt === 'string'
  );
}

export function sortLeaderboard(entries: LeaderboardEntry[]): LeaderboardEntry[] {
  return [...entries].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    const marginA = a.score - a.opponentScore;
    const marginB = b.score - b.opponentScore;
    if (marginB !== marginA) return marginB - marginA;
    return new Date(b.playedAt).getTime() - new Date(a.playedAt).getTime();
  });
}

export function loadLeaderboard(): LeaderboardEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return sortLeaderboard(parsed.filter(isValidEntry)).slice(0, MAX_ENTRIES);
  } catch {
    return [];
  }
}

function saveLeaderboard(entries: LeaderboardEntry[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage quota or privacy mode errors
  }
}

export interface RecordMatchParams {
  level: LevelKey;
  levelLabel: string;
  totalQuestions: number;
  scores: { A: number; B: number };
  simultaneousRace: boolean;
}

export function recordMatchToLeaderboard(params: RecordMatchParams): {
  entries: LeaderboardEntry[];
  addedIds: string[];
} {
  const current = loadLeaderboard();
  const { level, levelLabel, totalQuestions, scores, simultaneousRace } = params;

  if (scores.A <= 0 && scores.B <= 0) {
    return { entries: current, addedIds: [] };
  }

  const playedAt = new Date().toISOString();
  const mode: RaceMode = simultaneousRace ? 'simultaneous' : 'steal';
  const newEntries: LeaderboardEntry[] = [];

  const createEntry = (
    team: TeamKey,
    score: number,
    opponentScore: number,
    outcome: 'win' | 'draw'
  ): LeaderboardEntry => ({
    id: `${Date.now()}-${team}-${Math.random().toString(36).slice(2, 7)}`,
    team,
    teamName: TEAM_NAMES[team],
    score,
    opponentScore,
    totalQuestions,
    level,
    levelLabel,
    mode,
    outcome,
    playedAt,
  });

  if (scores.A > scores.B) {
    newEntries.push(createEntry('A', scores.A, scores.B, 'win'));
  } else if (scores.B > scores.A) {
    newEntries.push(createEntry('B', scores.B, scores.A, 'win'));
  } else {
    newEntries.push(createEntry('A', scores.A, scores.B, 'draw'));
    newEntries.push(createEntry('B', scores.B, scores.A, 'draw'));
  }

  const merged = sortLeaderboard([...newEntries, ...current]).slice(0, MAX_ENTRIES);
  saveLeaderboard(merged);

  const keptIds = new Set(merged.map((e) => e.id));
  const addedIds = newEntries.map((e) => e.id).filter((id) => keptIds.has(id));
  return { entries: merged, addedIds };
}

export function clearLeaderboard(): LeaderboardEntry[] {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }
  return [];
}

export function formatLeaderboardDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('th-TH', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}
