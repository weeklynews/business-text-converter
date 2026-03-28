"use client";

import { useCallback, useState } from "react";
import { TONES } from "@/lib/tones";

type ConvertResult = { subject: string; body: string };

export default function Home() {
  const [text, setText] = useState("");
  const [toneId, setToneId] = useState(TONES[0]?.id ?? "polite");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ConvertResult | null>(null);
  const [copyHint, setCopyHint] = useState<string | null>(null);

  const convert = useCallback(async () => {
    setError(null);
    setCopyHint(null);
    setLoading(true);
    try {
      const res = await fetch("/api/convert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ text, toneId }),
      });
      const data = (await res.json().catch(() => ({}))) as ConvertResult & {
        error?: string;
      };
      if (!res.ok) {
        setResult(null);
        setError(data.error ?? "変換に失敗しました。");
        return;
      }
      if (!data.subject || !data.body) {
        setResult(null);
        setError("変換結果が不正でした。");
        return;
      }
      setResult({ subject: data.subject, body: data.body });
    } catch {
      setResult(null);
      setError("通信に失敗しました。ネットワークを確認してください。");
    } finally {
      setLoading(false);
    }
  }, [text, toneId]);

  const clearAll = useCallback(() => {
    setText("");
    setError(null);
    setResult(null);
    setCopyHint(null);
    setToneId(TONES[0]?.id ?? "polite");
  }, []);

  async function copyToClipboard(label: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopyHint(`${label}をコピーしました。`);
    } catch {
      setCopyHint("コピーに失敗しました。ブラウザの権限を確認してください。");
    }
  }

  async function logout() {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
    } finally {
      window.location.href = "/login";
    }
  }

  const canConvert = text.trim().length > 0 && !loading;

  return (
    <div className="min-h-full bg-zinc-50 dark:bg-zinc-950">
      <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col gap-8 px-4 py-10 sm:px-6">
        <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              ビジネスメール トーン変換
            </h1>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              入力文を選んだトーンのメール本文に整え、件名を自動で付けます。
            </p>
          </div>
          <button
            type="button"
            onClick={() => void logout()}
            className="self-start rounded-lg border border-zinc-300 px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-zinc-100 dark:border-zinc-600 dark:hover:bg-zinc-900"
          >
            ログアウト
          </button>
        </header>

        <section className="flex flex-col gap-3">
          <label className="text-sm font-medium text-foreground" htmlFor="body-input">
            入力（メールのたたき台）
          </label>
          <textarea
            id="body-input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={10}
            placeholder="変換したい文章を貼り付けまたは入力してください。"
            className="w-full resize-y rounded-xl border border-zinc-300 bg-background px-3 py-2 text-base leading-relaxed text-foreground outline-none ring-zinc-400 focus:ring-2 dark:border-zinc-600"
            disabled={loading}
          />
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-medium text-foreground">トーン</h2>
          <div className="flex flex-col gap-3">
            {TONES.map((t) => (
              <label
                key={t.id}
                className={`flex cursor-pointer flex-col gap-1 rounded-xl border px-3 py-3 text-left transition-colors ${
                  toneId === t.id
                    ? "border-foreground bg-zinc-100 dark:bg-zinc-900"
                    : "border-zinc-200 hover:border-zinc-400 dark:border-zinc-700 dark:hover:border-zinc-500"
                }`}
              >
                <span className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="tone"
                    value={t.id}
                    checked={toneId === t.id}
                    onChange={() => setToneId(t.id)}
                    disabled={loading}
                    className="h-4 w-4"
                  />
                  <span className="font-medium text-foreground">{t.label}</span>
                </span>
                <span className="pl-6 text-sm text-zinc-600 dark:text-zinc-400">
                  {t.description}
                </span>
              </label>
            ))}
          </div>
        </section>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => void convert()}
            disabled={!canConvert}
            className="rounded-lg bg-foreground px-4 py-2.5 text-sm font-medium text-background transition-opacity disabled:opacity-40"
          >
            {loading ? "変換中…" : "変換"}
          </button>
          <button
            type="button"
            onClick={() => void convert()}
            disabled={!canConvert}
            className="rounded-lg border border-zinc-300 px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-600 dark:hover:bg-zinc-900"
          >
            同じ条件でもう一度
          </button>
          <button
            type="button"
            onClick={clearAll}
            disabled={loading}
            className="rounded-lg border border-zinc-300 px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-600 dark:hover:bg-zinc-900"
          >
            クリア
          </button>
        </div>

        {error ? (
          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200" role="alert">
            {error}
          </p>
        ) : null}

        {result ? (
          <section className="flex flex-col gap-4 rounded-xl border border-zinc-200 bg-background p-4 dark:border-zinc-700">
            <h2 className="text-sm font-semibold text-foreground">結果</h2>
            <div className="flex flex-col gap-1">
              <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                件名
              </span>
              <p className="whitespace-pre-wrap text-foreground">{result.subject}</p>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                本文
              </span>
              <p className="whitespace-pre-wrap text-foreground">{result.body}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void copyToClipboard("件名", result.subject)}
                className="rounded-lg bg-zinc-200 px-3 py-2 text-sm font-medium text-foreground hover:bg-zinc-300 dark:bg-zinc-800 dark:hover:bg-zinc-700"
              >
                件名をコピー
              </button>
              <button
                type="button"
                onClick={() => void copyToClipboard("本文", result.body)}
                className="rounded-lg bg-zinc-200 px-3 py-2 text-sm font-medium text-foreground hover:bg-zinc-300 dark:bg-zinc-800 dark:hover:bg-zinc-700"
              >
                本文をコピー
              </button>
              <button
                type="button"
                onClick={() =>
                  void copyToClipboard(
                    "件名と本文",
                    `${result.subject}\n\n${result.body}`,
                  )
                }
                className="rounded-lg border border-zinc-300 px-3 py-2 text-sm font-medium text-foreground hover:bg-zinc-100 dark:border-zinc-600 dark:hover:bg-zinc-900"
              >
                件名＋本文をコピー
              </button>
            </div>
            {copyHint ? (
              <p className="text-sm text-zinc-600 dark:text-zinc-400">{copyHint}</p>
            ) : null}
          </section>
        ) : null}
      </div>
    </div>
  );
}
