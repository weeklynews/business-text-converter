import type { ToneDefinition } from "./tones";

/** Anthropic API alias for Claude Haiku 4.5 (see https://docs.anthropic.com/en/docs/models-overview). */
export const DEFAULT_ANTHROPIC_MODEL = "claude-haiku-4-5";

const SYSTEM_PROMPT = `あなたは日本語ビジネスメールの文面を整えるアシスタントです。

厳守事項:
- 出力は次のJSONオブジェクトのみ。前後に説明文・マークダウン・コードフェンスを付けない。
- キーは "subject" と "body" のみ。値は文字列。
- "subject": 入力内容とトーンに即した日本語の件名（1行、改行なし）。
- "body": メール本文のみ。宛名・挨拶（例: 拝啓、お世話になっております）・結び（例: 敬具、よろしくお願いします）・署名・社名・連絡先の定型は一切含めない。
- 本文はメールにそのまま貼れるプレーンな日本語。必要なら空行で段落分けする。`;

export function buildUserPrompt(tone: ToneDefinition, text: string): string {
  return `次のトーン指示に従い、入力文を書き換えてください。

【トーン】${tone.label}
【トーンの詳細】${tone.instruction}

【入力文】
${text}`;
}

export function getSystemPrompt(): string {
  return SYSTEM_PROMPT;
}

export type ParsedEmailResult = {
  subject: string;
  body: string;
};

export function parseModelJson(raw: string): ParsedEmailResult {
  let s = raw.trim();
  const fence = /^```(?:json)?\s*/i;
  if (fence.test(s)) {
    s = s.replace(fence, "").replace(/```\s*$/i, "").trim();
  }
  const data = JSON.parse(s) as unknown;
  if (!data || typeof data !== "object") {
    throw new Error("invalid_json_shape");
  }
  const rec = data as Record<string, unknown>;
  const subject = rec.subject;
  const body = rec.body;
  if (typeof subject !== "string" || typeof body !== "string") {
    throw new Error("invalid_json_fields");
  }
  return { subject: subject.trim(), body: body.trim() };
}
