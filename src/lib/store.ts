"use client";

import { useSyncExternalStore } from "react";
import { addDays, diffDays, toDateKey } from "./date";

// MVP の仮実装：データはブラウザの localStorage に保存する。
// Supabase 導入時はこのモジュールの中身を差し替える。

export type Goal = {
  /** 叶えたい目標 */
  title: string;
  /** 1年後の自分（ゾワッとする姿） */
  futureSelf: string;
  /** 毎日の小さな一歩 */
  dailyAction: string;
  createdAt: string; // YYYY-MM-DD
};

export type CheckIn = {
  date: string; // YYYY-MM-DD
  note: string;
};

export type AppState = {
  goal: Goal | null;
  checkIns: CheckIn[];
};

const STORAGE_KEY = "zowah:v1";
const EMPTY: AppState = { goal: null, checkIns: [] };

let cache: AppState | null = null;
const listeners = new Set<() => void>();

function load(): AppState {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    cache = raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache!;
}

function save(next: AppState) {
  cache = next;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** 読み込み前（サーバー描画・ハイドレーション中）は null */
export function useAppState(): AppState | null {
  return useSyncExternalStore(subscribe, load, () => null);
}

export function saveGoal(goal: Omit<Goal, "createdAt">) {
  save({ ...load(), goal: { ...goal, createdAt: toDateKey() } });
}

export function checkInToday(note: string) {
  const today = toDateKey();
  const rest = load().checkIns.filter((c) => c.date !== today);
  save({ ...load(), checkIns: [...rest, { date: today, note: note.trim() }] });
}

export function resetAll() {
  save(EMPTY);
}

export type Stats = {
  doneToday: boolean;
  /** 連続日数（今日まだなら昨日までの連続） */
  streak: number;
  /** これまでの合計日数（途切れても消えない） */
  total: number;
  /** 始めてから何日目か */
  dayNumber: number;
  /** 最後の記録から2日以上空いている */
  isComeback: boolean;
  /** 空いた日数 */
  missedDays: number;
  /** 直近14日の記録（古い順） */
  recent: { date: string; done: boolean }[];
};

export function computeStats(state: AppState, today = toDateKey()): Stats {
  const dates = new Set(state.checkIns.map((c) => c.date));
  const doneToday = dates.has(today);

  let streak = 0;
  let cursor = doneToday ? today : addDays(today, -1);
  while (dates.has(cursor)) {
    streak++;
    cursor = addDays(cursor, -1);
  }

  const start = state.goal?.createdAt ?? today;
  const last = [...dates].sort().at(-1) ?? start;
  const gap = diffDays(last, today);
  // 一度も記録がない場合は開始日からの空きで判定する
  const isComeback = !doneToday && gap >= 2;

  const recent = Array.from({ length: 14 }, (_, i) => {
    const date = addDays(today, i - 13);
    return { date, done: dates.has(date) };
  });

  return {
    doneToday,
    streak,
    total: dates.size,
    dayNumber: diffDays(start, today) + 1,
    isComeback,
    missedDays: isComeback ? gap - 1 : 0,
    recent,
  };
}
