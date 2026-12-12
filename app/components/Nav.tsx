"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/neon-auth-client";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/families", label: "Families" },
  { href: "/review", label: "Review Queue" },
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
  const pathname = usePathname();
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
      await authClient.signOut();
    } finally {
      router.push("/login");
      router.refresh();
    }
  }

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div style={{ display: "flex", alignItems: "center", gap: "18px", flexWrap: "wrap" }}>
          <Link href="/" className="brand">
            <span className="brand-mark">R</span>
            <span>Ration Desk</span>
          </Link>

          <nav aria-label="Main navigation" className="nav-links">
            {NAV_LINKS.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`nav-link ${isActive ? "nav-link-active" : ""}`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {user && (
          <div className="user-pill">
            <span>{user.name ? `${user.name}` : user.email}</span>
            <span className={`badge ${user.role === "supervisor" ? "badge-info" : "badge-ok"}`}>
              {user.role}
            </span>
            <button type="button" onClick={handleSignOut} className="btn btn-outline btn-sm">
              Sign out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
