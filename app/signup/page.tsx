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

      router.push("/families");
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
    <main style={{ maxWidth: "420px", margin: "40px auto" }}>
      <h1>Sign up for Ration Desk</h1>
      <p>Create a desk account with your email and password.</p>

      <form
        onSubmit={handleSubmit}
        style={{
          display: "grid",
          gap: "12px",
          padding: "16px",
          border: "1px solid #d7dce3",
          borderRadius: "8px",
        }}
      >
        <label style={{ display: "grid", gap: "4px" }}>
          <span>Your name</span>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Ayesha Khan"
            style={{ padding: "8px" }}
          />
        </label>

        <label style={{ display: "grid", gap: "4px" }}>
          <span>Email</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="vol1@rationdesk.test"
            style={{ padding: "8px" }}
          />
        </label>

        <label style={{ display: "grid", gap: "4px" }}>
          <span>Password</span>
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ padding: "8px" }}
          />
        </label>

        <button
          type="submit"
          disabled={loading}
          style={{
            padding: "10px 16px",
            backgroundColor: "#124e78",
            color: "#ffffff",
            border: "none",
            borderRadius: "6px",
            fontWeight: 600,
            cursor: loading ? "wait" : "pointer",
          }}
        >
          {loading ? "Creating account..." : "Sign up"}
        </button>
      </form>

      {message && (
        <div
          role="status"
          style={{
            padding: "12px",
            marginTop: "16px",
            borderRadius: "6px",
            backgroundColor: message.type === "success" ? "#e8f5e9" : "#fdecea",
            color: message.type === "success" ? "#1b5e20" : "#8a1c1c",
            border: `1px solid ${message.type === "success" ? "#a5d6a7" : "#f5c2c7"}`,
          }}
        >
          {message.text}
        </div>
      )}

      <p style={{ marginTop: "16px" }}>
        Already have an account? <Link href="/login">Sign in</Link>
      </p>
    </main>
  );
}
