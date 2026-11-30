"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Boxes } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form";
import { ApiError, apiConfigured, signIn } from "@/lib/api";

export function LoginScreen() {
  const router = useRouter();
  const [tenant, setTenant] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await signIn(tenant.trim().toLowerCase(), email.trim(), password);
      router.push("/");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Sign-in failed. Try again.");
      setBusy(false);
    }
  };

  return (
    <main className="flex flex-1 items-center justify-center px-5 py-10">
      <form onSubmit={submit} className="flex w-full max-w-[400px] flex-col gap-4 rounded-2xl border border-line bg-white p-7 shadow-sm" aria-describedby={error ? "login-error" : undefined}>
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-900 text-white"><Boxes size={22} aria-hidden="true" /></span>
          <div>
            <h1 className="text-xl font-bold">Sign in</h1>
            <p className="text-[13px] text-muted">Universal ERP</p>
          </div>
        </div>

        {!apiConfigured ? (
          <p className="rounded-lg bg-amber-50 px-3 py-2.5 text-[13px] text-amber-900">
            This copy runs on sample data, so there is nothing to sign in to. Build the web app with <code>NEXT_PUBLIC_API_URL</code> set to your API address to use real data.
          </p>
        ) : null}

        <Field label="Company account" hint="The short account name you got when your company was registered, e.g. abc-retail">
          <Input required autoComplete="organization" value={tenant} onChange={(e) => setTenant(e.target.value)} disabled={!apiConfigured} />
        </Field>
        <Field label="Email">
          <Input required type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} disabled={!apiConfigured} />
        </Field>
        <Field label="Password">
          <Input required type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} disabled={!apiConfigured} />
        </Field>

        {error ? (
          <p id="login-error" role="alert" className="rounded-lg bg-red-50 px-3 py-2.5 text-[13px] text-red-800">{error}</p>
        ) : null}

        <Button type="submit" variant="primary" size="lg" disabled={!apiConfigured || busy}>
          {busy ? "Signing in…" : "Sign in"}
        </Button>
        <Button href="/" variant="ghost">Back to the demo</Button>
      </form>
    </main>
  );
}
