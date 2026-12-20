"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { checkInToday, computeStats, useAppState } from "@/lib/store";

export default function TodayPage() {
  const router = useRouter();
  const state = useAppState();
  const [note, setNote] = useState("");

  useEffect(() => {
    if (state && !state.goal) router.replace("/goal/new");
  }, [state, router]);

  if (!state?.goal) return null;

  const { goal } = state;
  const stats = computeStats(state);

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-5 px-6 py-10">
      <header>
        <p className="text-xs font-bold tracking-widest text-muted">DAY {stats.dayNumber}</p>
        <h1 className="mt-1 text-xl font-bold leading-snug">{goal.title}</h1>
      </header>

      {stats.isComeback && (
        <section className="rounded-3xl border border-accent/40 bg-accent/10 p-5">
          <p className="font-bold">おかえりなさい。</p>
          <p className="mt-2 text-sm leading-7">
            {stats.missedDays}日あいても大丈夫。これまで積み上げた
            <span className="font-bold">{stats.total}日</span>
            は消えていません。今日の一歩だけで、また始められます。
          </p>
        </section>
      )}

      <section className="rounded-3xl bg-surface p-5">
        <p className="text-xs font-bold tracking-widest text-accent">1年後の自分</p>
        <p className="mt-2 leading-7">{goal.futureSelf}</p>
      </section>

      <section className="rounded-3xl bg-surface p-5">
        <p className="text-xs font-bold tracking-widest text-muted">今日の一歩</p>
        <p className="mt-2 text-lg font-bold leading-7">{goal.dailyAction}</p>

        {stats.doneToday ? (
          <div className="mt-5 rounded-2xl bg-background/60 p-4 text-center">
            <p className="text-2xl">✓</p>
            <p className="mt-1 font-bold">今日もできた</p>
            <p className="mt-1 text-sm text-muted">
              1年後の自分に、また一歩近づきました。
            </p>
          </div>
        ) : (
          <div className="mt-5 flex flex-col gap-3">
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="ひとこと（任意）"
              maxLength={100}
              className="h-12 rounded-2xl bg-background/60 px-4 outline-none placeholder:text-muted/60 focus:ring-2 focus:ring-accent"
            />
            <button
              type="button"
              onClick={() => checkInToday(note)}
              className="h-14 rounded-full bg-accent font-bold text-background transition active:scale-95"
            >
              できた！
            </button>
          </div>
        )}
      </section>

      <section className="grid grid-cols-2 gap-3">
        <div className="rounded-3xl bg-surface p-5">
          <p className="text-xs text-muted">連続</p>
          <p className="mt-1 text-3xl font-bold">
            {stats.streak}
            <span className="ml-1 text-sm font-normal text-muted">日</span>
          </p>
        </div>
        <div className="rounded-3xl bg-surface p-5">
          <p className="text-xs text-muted">合計</p>
          <p className="mt-1 text-3xl font-bold">
            {stats.total}
            <span className="ml-1 text-sm font-normal text-muted">日</span>
          </p>
        </div>
      </section>

      <section className="rounded-3xl bg-surface p-5">
        <p className="text-xs text-muted">直近14日</p>
        <div className="mt-3 grid grid-cols-7 gap-2">
          {stats.recent.map((d) => (
            <div
              key={d.date}
              title={d.date}
              className={`aspect-square rounded-lg ${d.done ? "bg-accent" : "bg-background/60"}`}
            />
          ))}
        </div>
      </section>
    </main>
  );
}
