"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase-browser";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/families", label: "Families" },
  { href: "/stock", label: "Stock" },
  { href: "/distribution", label: "Distribution" },
  { href: "/report", label: "Monthly Report" },
];

type CurrentUser = {
  email: string;
  name: string | null;
  role: "supervisor" | "volunteer";
};

export default function Nav() {
  const router = useRouter();
  const [user, setUser] = useState<CurrentUser | null>(null);

  useEffect(() => {
    async function loadUser() {
      try {
        const res = await fetch("/api/auth/me");
        if (!res.ok) return;
        const json = (await res.json()) as { ok: boolean; user?: CurrentUser };
        if (json.ok && json.user) {
          setUser(json.user);
        }
      } catch {
        // Ignore if auth is not configured
      }
    }
    loadUser();
  }, []);

  async function handleSignOut() {
    try {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
    } finally {
      router.push("/login");
      router.refresh();
    }
  }

  return (
    <nav
      aria-label="Main navigation"
      style={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "12px",
        padding: "12px 0",
        marginBottom: "20px",
        borderBottom: "1px solid #d7dce3",
      }}
    >
      <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
        {NAV_LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            style={{
              textDecoration: "none",
              color: "#124e78",
              fontWeight: 600,
              padding: "4px 8px",
              borderRadius: "4px",
            }}
          >
            {link.label}
          </Link>
        ))}
      </div>

      {user && (
        <div style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "14px" }}>
          <span>
            {user.name ? `${user.name} (${user.email})` : user.email} —{" "}
            <strong>{user.role}</strong>
          </span>
          <button
            type="button"
            onClick={handleSignOut}
            style={{
              padding: "6px 10px",
              border: "1px solid #d7dce3",
              borderRadius: "4px",
              backgroundColor: "#ffffff",
              cursor: "pointer",
            }}
          >
            Sign out
          </button>
        </div>
      )}
    </nav>
  );
}
