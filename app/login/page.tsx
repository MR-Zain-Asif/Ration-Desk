"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { authClient } from "@/lib/neon-auth-client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    setLoading(true);
    setError(null);

    try {
      const { error: signInError } = await authClient.signIn.email({
        email: email.trim(),
        password,
      });

      if (signInError) {
        setError(signInError.message ?? "Could not sign in.");
        return;
      }

      router.push("/");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-shell">
      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "14px" }}>
        <span className="brand-mark">R</span>
        <strong style={{ fontSize: "18px" }}>Ration Desk</strong>
      </div>
      <h1 className="page-title" style={{ fontSize: "24px" }}>Sign in</h1>
      <p className="page-subtitle" style={{ marginBottom: "18px" }}>
        Use your volunteer or supervisor account to open the desk.
      </p>

      <form onSubmit={handleSubmit} style={{ display: "grid", gap: "14px" }}>
        <label className="field">
          <span>Email</span>
          <input
            className="input"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="vol1@rationdesk.test"
          />
        </label>

        <label className="field">
          <span>Password</span>
          <input
            className="input"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>

        <button type="submit" disabled={loading} className="btn btn-primary">
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>

      {error && (
        <div role="alert" className="alert alert-error" style={{ marginTop: "16px", marginBottom: 0 }}>
          {error}
        </div>
      )}

      <p style={{ marginTop: "18px", marginBottom: 0, fontSize: "14px", color: "var(--muted)" }}>
        New volunteer? <Link href="/signup">Create an account</Link>
      </p>
    </main>
  );
}
