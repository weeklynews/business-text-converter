import { NextResponse } from "next/server";
import { signSessionToken } from "@/lib/auth-jwt";
import { SESSION_COOKIE_NAME } from "@/lib/auth-constants";
import { verifyPassword } from "@/lib/password";

export async function POST(request: Request) {
  const configured = process.env.APP_ACCESS_PASSWORD;
  if (!configured) {
    return NextResponse.json(
      { error: "サーバー設定が不足しています。" },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "リクエストが不正です。" }, { status: 400 });
  }

  const password =
    body && typeof body === "object" && "password" in body
      ? (body as { password?: unknown }).password
      : undefined;

  if (typeof password !== "string") {
    return NextResponse.json({ error: "パスワードを入力してください。" }, { status: 400 });
  }

  if (!verifyPassword(password, configured)) {
    return NextResponse.json({ error: "パスワードが正しくありません。" }, { status: 401 });
  }

  let token: string;
  try {
    token = await signSessionToken();
  } catch {
    return NextResponse.json(
      { error: "認証の初期化に失敗しました。環境変数を確認してください。" },
      { status: 503 },
    );
  }

  const res = NextResponse.json({ ok: true });
  const isProd = process.env.NODE_ENV === "production";
  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}
