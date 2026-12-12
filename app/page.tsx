"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Nav from "@/app/components/Nav";
import { getPackageCapacity } from "@/lib/distribution-helpers";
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
  const stock = desk.getStock();
  const lowStock = desk.getLowStockItems();
  const capacity = getPackageCapacity(stock);
  const month = getCurrentMonthIso();
  const report = desk.getMonthlyReport(month);

  return (
    <>
      <Nav />
      <main className="page-shell">
        <section className="hero" aria-label="Ration Desk Hero">
          <div>
            <span className="hero-eyebrow">Karachi Welfare Desk · Live Operations</span>
            <h1 className="hero-title">
              Fair monthly ration distribution without duplicate slips or stock surprises.
            </h1>
            <p className="hero-subtitle">
              Register families with automatic eligibility checks, review borderline cases as a
              supervisor, track all five ration items in real time, and issue numbered monthly
              slips in seconds.
            </p>
            <div className="hero-actions">
              <Link href="/families" className="btn btn-primary">
                Register Family
              </Link>
              <Link href="/distribution" className="btn btn-success">
                Give Monthly Ration
              </Link>
              <Link href="/review" className="btn btn-outline">
                Review Queue ({loading ? "…" : reviewCount})
              </Link>
            </div>
          </div>

          <div className="hero-panel">
            <h2 className="hero-panel-title">Today&apos;s Readiness ({month})</h2>
            <div style={{ display: "grid", gap: "10px", fontSize: "14px" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Small packages ready</span>
                <strong>{loading ? "…" : capacity.small}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Large packages ready</span>
                <strong>{loading ? "…" : capacity.large}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Families served this month</span>
                <strong>{loading ? "…" : report.familiesServed}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Unserved eligible families</span>
                <strong>{loading ? "…" : report.notServed.length}</strong>
              </div>
            </div>
          </div>
        </section>

        {!loading && lowStock.length > 0 && (
          <div role="alert" className="alert alert-warn">
            Low stock warning: <strong>{lowStock.join(", ")}</strong> (below 5 Large packages).{" "}
            <Link href="/stock">Restock now →</Link>
          </div>
        )}

        <section className="stats-grid" aria-label="Desk overview">
          <div className="stat-card">
            <span className="stat-label">Total families</span>
            <strong className="stat-value">{loading ? "…" : families.length}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Eligible</span>
            <strong className="stat-value">{loading ? "…" : eligibleCount}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Pending review</span>
            <strong className="stat-value">{loading ? "…" : reviewCount}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Low stock items</span>
            <strong className="stat-value">{loading ? "…" : lowStock.length}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Served ({month})</span>
            <strong className="stat-value">{loading ? "…" : report.familiesServed}</strong>
          </div>
        </section>

        <h2 className="section-title">Desk Workflow</h2>
        <div className="workflow-grid">
          <Link href="/families" className="workflow-card">
            <span className="badge badge-info">Step 1</span>
            <h3 style={{ margin: "10px 0 6px", fontSize: "16px" }}>Families</h3>
            <p style={{ margin: 0, fontSize: "14px", color: "var(--muted)" }}>
              Register households, search by name or masked CNIC, and check eligibility.
            </p>
          </Link>
          <Link href="/review" className="workflow-card">
            <span className="badge badge-warn">Step 2</span>
            <h3 style={{ margin: "10px 0 6px", fontSize: "16px" }}>Supervisor Review</h3>
            <p style={{ margin: 0, fontSize: "14px", color: "var(--muted)" }}>
              Approve borderline review families and send them straight to distribution.
            </p>
          </Link>
          <Link href="/stock" className="workflow-card">
            <span className="badge badge-ok">Step 3</span>
            <h3 style={{ margin: "10px 0 6px", fontSize: "16px" }}>Stock</h3>
            <p style={{ margin: 0, fontSize: "14px", color: "var(--muted)" }}>
              Add flour, rice, sugar, oil, and daal and monitor low-stock targets.
            </p>
          </Link>
          <Link href="/report" className="workflow-card">
            <span className="badge badge-info">Step 4</span>
            <h3 style={{ margin: "10px 0 6px", fontSize: "16px" }}>Distribution &amp; Report</h3>
            <p style={{ margin: 0, fontSize: "14px", color: "var(--muted)" }}>
              Issue monthly slips with one-click CNIC selection and export CSV reports.
            </p>
          </Link>
        </div>

        <h2 className="section-title">Volunteer &amp; Supervisor Role Guide</h2>
        <div className="form-grid-2">
          <div className="card">
            <span className="badge badge-ok">Volunteer</span>
            <h3 style={{ margin: "10px 0 6px", fontSize: "16px" }}>Daily Desk Operations</h3>
            <p style={{ margin: 0, fontSize: "14px", color: "var(--muted)" }}>
              Register families, enter bulk stock boxes, distribute monthly ration slips, and
              export monthly CSV reports.
            </p>
          </div>
          <div className="card">
            <span className="badge badge-info">Supervisor</span>
            <h3 style={{ margin: "10px 0 6px", fontSize: "16px" }}>Approvals &amp; Oversight</h3>
            <p style={{ margin: 0, fontSize: "14px", color: "var(--muted)" }}>
              Includes all volunteer actions plus server-verified approval of borderline{" "}
              <strong>review</strong> families into eligible status.
            </p>
          </div>
        </div>
      </main>
    </>
  );
}
