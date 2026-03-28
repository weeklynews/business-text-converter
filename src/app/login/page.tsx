import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SESSION_COOKIE_NAME } from "@/lib/auth-constants";
import { verifySessionToken } from "@/lib/auth-jwt";
import { LoginForm } from "./login-form";

async function ensureGuest() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE_NAME)?.value;
  if (token && (await verifySessionToken(token))) {
    redirect("/");
  }
}

export default async function LoginPage() {
  await ensureGuest();
  return (
    <Suspense
      fallback={
        <div className="flex min-h-full items-center justify-center text-sm text-zinc-500">
          読み込み中…
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
