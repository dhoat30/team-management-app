import Link from "next/link";

import { LoginForm } from "@/components/auth-actions";
import { requestMagicLink } from "./actions";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm space-y-6">
        <div className="space-y-2">
          <Link className="text-sm font-medium text-muted-foreground" href="/">
            Orchard OS
          </Link>
          <h1 className="text-2xl font-semibold">Sign in</h1>
          <p className="text-sm text-muted-foreground">
            Enter your email and use the magic link printed in the dev console.
          </p>
        </div>
        <LoginForm action={requestMagicLink} />
      </div>
    </main>
  );
}
