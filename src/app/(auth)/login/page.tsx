import { Suspense } from "react";

import { safeInternalPath } from "@/lib/validation/auth";

import { LoginForm } from "./login-form";

type LoginSearchParams = {
  callback?: string | string[];
  callbackURL?: string | string[];
};

function LoginFallback() {
  return (
    <div className="animate-pulse space-y-4" aria-hidden="true">
      <div className="h-3 w-24 bg-muted" />
      <div className="h-10 w-3/4 bg-muted" />
      <div className="h-10 w-full bg-muted" />
      <div className="h-10 w-full bg-muted" />
    </div>
  );
}

async function LoginFormLoader({
  searchParams,
}: {
  searchParams: Promise<LoginSearchParams>;
}) {
  const query = await searchParams;
  const requested = query.callback ?? query.callbackURL;
  return <LoginForm callbackPath={safeInternalPath(requested)} />;
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<LoginSearchParams>;
}) {
  return (
    <Suspense fallback={<LoginFallback />}>
      <LoginFormLoader searchParams={searchParams} />
    </Suspense>
  );
}
