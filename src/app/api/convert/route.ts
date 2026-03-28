import Anthropic from "@anthropic-ai/sdk";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { verifySessionToken } from "@/lib/auth-jwt";
import { SESSION_COOKIE_NAME } from "@/lib/auth-constants";
import {
  DEFAULT_ANTHROPIC_MODEL,
  buildUserPrompt,
  getSystemPrompt,
  parseModelJson,
} from "@/lib/claude-email";
import { getToneById, isValidToneId } from "@/lib/tones";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token || !(await verifySessionToken(token))) {
    return NextResponse.json({ error: "認証が必要です。" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "リクエストが不正です。" }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "リクエストが不正です。" }, { status: 400 });
  }

  const { text, toneId } = body as { text?: unknown; toneId?: unknown };

  if (typeof text !== "string" || !text.trim()) {
    return NextResponse.json({ error: "本文を入力してください。" }, { status: 400 });
  }

  if (typeof toneId !== "string" || !isValidToneId(toneId)) {
    return NextResponse.json({ error: "トーンの指定が不正です。" }, { status: 400 });
  }

  const tone = getToneById(toneId);
  if (!tone) {
    return NextResponse.json({ error: "トーンの指定が不正です。" }, { status: 400 });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "変換サービスが利用できません。設定を確認してください。" },
      { status: 503 },
    );
  }

  const model = process.env.ANTHROPIC_MODEL?.trim() || DEFAULT_ANTHROPIC_MODEL;

  const anthropic = new Anthropic({ apiKey });

  try {
    const msg = await anthropic.messages.create({
      model,
      max_tokens: 4096,
      system: getSystemPrompt(),
      messages: [
        {
          role: "user",
          content: buildUserPrompt(tone, text.trim()),
        },
      ],
    });

    const block = msg.content.find((b) => b.type === "text");
    if (!block || block.type !== "text") {
      return NextResponse.json(
        { error: "変換結果を取得できませんでした。しばらくしてから再度お試しください。" },
        { status: 502 },
      );
    }

    let parsed;
    try {
      parsed = parseModelJson(block.text);
    } catch {
      return NextResponse.json(
        { error: "変換結果の形式が正しくありませんでした。もう一度お試しください。" },
        { status: 502 },
      );
    }

    if (!parsed.subject || !parsed.body) {
      return NextResponse.json(
        { error: "件名または本文が空でした。入力を変えて再度お試しください。" },
        { status: 502 },
      );
    }

    return NextResponse.json(parsed);
  } catch (e: unknown) {
    const status =
      e && typeof e === "object" && "status" in e && typeof (e as { status: unknown }).status === "number"
        ? (e as { status: number }).status
        : undefined;

    if (status === 429) {
      return NextResponse.json(
        { error: "利用制限に達しました。しばらくしてから再度お試しください。" },
        { status: 429 },
      );
    }

    if (status === 401 || status === 403) {
      return NextResponse.json(
        { error: "変換サービスの認証に失敗しました。設定を確認してください。" },
        { status: 503 },
      );
    }

    console.error("convert_error", { status: status ?? "unknown" });
    return NextResponse.json(
      { error: "変換に失敗しました。しばらくしてから再度お試しください。" },
      { status: 502 },
    );
  }
}
