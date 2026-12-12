"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Nav from "@/app/components/Nav";
import { createRationDesk, type DeskData } from "@/lib/ration-desk";
import { getStoredFamilies } from "@/lib/storage";

function getCurrentMonthIso(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

export default function Home() {
  const [data, setData] = useState<DeskData | undefined>(undefined);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/desk");
        const json = (await res.json()) as { ok: boolean; data?: DeskData };
        if (json.ok && json.data) {
          setData(json.data);
        }
      } catch {
        // Ignore if not loaded yet
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const desk = createRationDesk(data);
  const families = getStoredFamilies(desk.getData());
  const eligibleCount = families.filter((f) => f.status === "eligible").length;
  const reviewCount = families.filter((f) => f.status === "review").length;
  const lowStock = desk.getLowStockItems();
  const month = getCurrentMonthIso();
  const report = desk.getMonthlyReport(month);

  return (
    <main>
      <Nav />
      <h1>Ration Desk</h1>
      <p>
        Karachi welfare desk app for registering families, managing ration stock,
        distributing monthly packages, and viewing monthly reports.
      </p>

      <section
        aria-label="Desk overview"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
          gap: "12px",
          margin: "20px 0",
        }}
      >
        <div style={{ padding: "12px", border: "1px solid #d7dce3", borderRadius: "8px" }}>
          <div style={{ fontSize: "13px", color: "#52606d" }}>Total families</div>
          <strong style={{ fontSize: "24px" }}>{loading ? "…" : families.length}</strong>
        </div>
        <div style={{ padding: "12px", border: "1px solid #d7dce3", borderRadius: "8px" }}>
          <div style={{ fontSize: "13px", color: "#52606d" }}>Eligible</div>
          <strong style={{ fontSize: "24px" }}>{loading ? "…" : eligibleCount}</strong>
        </div>
        <div style={{ padding: "12px", border: "1px solid #d7dce3", borderRadius: "8px" }}>
          <div style={{ fontSize: "13px", color: "#52606d" }}>Pending review</div>
          <strong style={{ fontSize: "24px" }}>{loading ? "…" : reviewCount}</strong>
        </div>
        <div style={{ padding: "12px", border: "1px solid #d7dce3", borderRadius: "8px" }}>
          <div style={{ fontSize: "13px", color: "#52606d" }}>Low stock items</div>
          <strong style={{ fontSize: "24px" }}>{loading ? "…" : lowStock.length}</strong>
        </div>
        <div style={{ padding: "12px", border: "1px solid #d7dce3", borderRadius: "8px" }}>
          <div style={{ fontSize: "13px", color: "#52606d" }}>Served ({month})</div>
          <strong style={{ fontSize: "24px" }}>{loading ? "…" : report.familiesServed}</strong>
        </div>
      </section>

      {!loading && lowStock.length > 0 && (
        <div
          role="alert"
          style={{
            padding: "12px",
            marginBottom: "20px",
            borderRadius: "6px",
            backgroundColor: "#fff4e5",
            color: "#663c00",
            border: "1px solid #ffd599",
            fontWeight: 600,
          }}
        >
          Low stock warning: {lowStock.join(", ")}. <Link href="/stock">Restock now</Link>
        </div>
      )}

      <ul>
        <li>
          <Link href="/families">Families</Link> — register families, search, and approve reviews
        </li>
        <li>
          <Link href="/stock">Stock</Link> — add stock and monitor low-stock warnings
        </li>
        <li>
          <Link href="/distribution">Distribution</Link> — give monthly ration and issue slips
        </li>
        <li>
          <Link href="/report">Monthly Report</Link> — view monthly totals and download CSV
        </li>
      </ul>
    </main>
  );
}
