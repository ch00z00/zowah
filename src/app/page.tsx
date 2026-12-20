import { StartButton } from "@/components/StartButton";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-6 py-16 text-center">
      <h1 className="text-5xl font-bold tracking-tight">ZOWAH</h1>
      <p className="text-lg text-muted">目標達成のための AI パートナー</p>
      <p className="max-w-sm text-sm leading-7 text-muted">
        1年後の自分を想像して、ゾワッとする。
        <br />
        想像したその姿を、現実にしよう。
      </p>
      <div className="mt-6 flex w-full justify-center">
        <StartButton />
      </div>
    </main>
  );
}
