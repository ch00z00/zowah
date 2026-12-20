"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { saveGoal } from "@/lib/store";

// MVP の仮実装：3ステップの入力フォーム。
// Claude API 導入後は AI との対話でこの3つを引き出す形に置き換える。

const STEPS = [
  {
    key: "title",
    label: "STEP 1",
    question: "今年、叶えたいことは？",
    hint: "大きくても、ぼんやりでも大丈夫。",
    placeholder: "例：英語で仕事ができるようになる",
  },
  {
    key: "futureSelf",
    label: "STEP 2",
    question: "1年後、それが叶った自分はどんな姿？",
    hint: "どこで、誰と、何をしている？ 想像してゾワッとする姿を言葉にしよう。",
    placeholder: "例：海外のチームと英語で会議をして、自分の意見で議論を動かしている",
  },
  {
    key: "dailyAction",
    label: "STEP 3",
    question: "そのために、毎日できる小さな一歩は？",
    hint: "サボりたい日でもできるくらい小さく。",
    placeholder: "例：英語の音声を5分聞く",
  },
] as const;

type Key = (typeof STEPS)[number]["key"];

export default function NewGoalPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<Record<Key, string>>({
    title: "",
    futureSelf: "",
    dailyAction: "",
  });

  const current = STEPS[step];
  const value = values[current.key];
  const isLast = step === STEPS.length - 1;

  function next() {
    if (!value.trim()) return;
    if (!isLast) {
      setStep(step + 1);
      return;
    }
    saveGoal({
      title: values.title.trim(),
      futureSelf: values.futureSelf.trim(),
      dailyAction: values.dailyAction.trim(),
    });
    router.push("/today");
  }

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-6 py-10">
      <div className="mb-10 flex gap-2">
        {STEPS.map((s, i) => (
          <div
            key={s.key}
            className={`h-1 flex-1 rounded-full ${i <= step ? "bg-accent" : "bg-surface"}`}
          />
        ))}
      </div>

      <p className="text-xs font-bold tracking-widest text-accent">{current.label}</p>
      <h1 className="mt-2 text-2xl font-bold leading-snug">{current.question}</h1>
      <p className="mt-3 text-sm leading-6 text-muted">{current.hint}</p>

      <textarea
        key={current.key}
        autoFocus
        value={value}
        onChange={(e) => setValues({ ...values, [current.key]: e.target.value })}
        placeholder={current.placeholder}
        rows={4}
        className="mt-6 w-full resize-none rounded-2xl bg-surface p-4 leading-7 outline-none placeholder:text-muted/60 focus:ring-2 focus:ring-accent"
      />

      <div className="mt-auto flex gap-3 pt-10">
        {step > 0 && (
          <button
            type="button"
            onClick={() => setStep(step - 1)}
            className="h-14 rounded-full px-6 text-muted"
          >
            戻る
          </button>
        )}
        <button
          type="button"
          onClick={next}
          disabled={!value.trim()}
          className="h-14 flex-1 rounded-full bg-accent font-bold text-background transition active:scale-95 disabled:opacity-30"
        >
          {isLast ? "はじめる" : "次へ"}
        </button>
      </div>
    </main>
  );
}
