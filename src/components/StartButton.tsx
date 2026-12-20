"use client";

import Link from "next/link";
import { useAppState } from "@/lib/store";

export function StartButton() {
  const state = useAppState();
  if (!state) return <div className="h-14" />;

  const hasGoal = state.goal !== null;
  return (
    <Link
      href={hasGoal ? "/today" : "/goal/new"}
      className="flex h-14 w-full max-w-xs items-center justify-center rounded-full bg-accent font-bold text-background transition active:scale-95"
    >
      {hasGoal ? "今日のチェックインへ" : "目標をつくる"}
    </Link>
  );
}
