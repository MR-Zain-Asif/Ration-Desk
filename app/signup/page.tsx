"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { authClient } from "@/lib/neon-auth-client";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    setLoading(true);
    setMessage(null);

    try {
      const { error } = await authClient.signUp.email({
        name: name.trim() || email.trim(),
        email: email.trim(),
        password,
      });

      if (error) {
        setMessage({ type: "error", text: error.message ?? "Could not create account." });
        return;
      }

      router.push("/");
      router.refresh();
    } catch (err) {
      setMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Could not create account.",
      });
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
      <h1 className="page-title" style={{ fontSize: "24px" }}>Create an account</h1>
      <p className="page-subtitle" style={{ marginBottom: "18px" }}>
        Sign up with your desk email and password.
      </p>

      <form onSubmit={handleSubmit} style={{ display: "grid", gap: "14px" }}>
        <label className="field">
          <span>Your name</span>
          <input
            className="input"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Ayesha Khan"
          />
        </label>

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
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>

        <button type="submit" disabled={loading} className="btn btn-primary">
          {loading ? "Creating account..." : "Sign up"}
        </button>
      </form>

      {message && (
        <div
          role="status"
          className={`alert ${message.type === "success" ? "alert-success" : "alert-error"}`}
          style={{ marginTop: "16px", marginBottom: 0 }}
        >
          {message.text}
        </div>
      )}

      <p style={{ marginTop: "18px", marginBottom: 0, fontSize: "14px", color: "var(--muted)" }}>
        Already have an account? <Link href="/login">Sign in</Link>
      </p>
    </main>
  );
}
