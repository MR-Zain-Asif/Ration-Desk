"use client";

import { useEffect, useState } from "react";
import Nav from "@/app/components/Nav";
import { buildMonthlyReportCsv } from "@/lib/csv";
import {
  AREAS,
  createRationDesk,
  ITEM_UNITS,
  ITEMS,
  maskCnic,
  type DeskData,
} from "@/lib/ration-desk";

function getCurrentMonthIso(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

export default function ReportPage() {
  const [month, setMonth] = useState(getCurrentMonthIso);
  const [savedData, setSavedData] = useState<DeskData | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/desk");
        const json = (await res.json()) as { ok: boolean; data?: DeskData; error?: string };
        if (json.ok && json.data) {
          setSavedData(json.data);
        } else if (json.error) {
          setError(json.error);
        }
      } catch {
        setError("Could not load report data from database.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const desk = createRationDesk(savedData);
  const report = desk.getMonthlyReport(month);

  function handleDownloadCsv() {
    const csv = buildMonthlyReportCsv(month, report, (cnic) => desk.getFamily(cnic));
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ration-report-${month}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <Nav />
      <main className="page-shell">
        <div className="page-header">
          <h1 className="page-title">Monthly report</h1>
          <p className="page-subtitle">
            View families served, area breakdown, stock used, and unserved eligible families.
          </p>
        </div>

        {error && (
          <div role="status" className="alert alert-error">
            {error}
          </div>
        )}

        <div className="filter-bar" style={{ alignItems: "center" }}>
          <label style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontWeight: 600 }}>
            <span>Month:</span>
            <input
              className="input"
              style={{ width: "auto" }}
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
            />
          </label>

          <button
            type="button"
            onClick={handleDownloadCsv}
            disabled={loading}
            className="btn btn-primary"
          >
            Download CSV
          </button>
        </div>

        {loading ? (
          <p className="page-subtitle">Loading report...</p>
        ) : (
          <>
            <div className="stats-grid" style={{ maxWidth: "360px", marginTop: "8px" }}>
              <div className="stat-card">
                <span className="stat-label">Families served ({month})</span>
                <strong className="stat-value">{report.familiesServed}</strong>
              </div>
              <div className="stat-card">
                <span className="stat-label">Unserved eligible</span>
                <strong className="stat-value">{report.notServed.length}</strong>
              </div>
            </div>

            <h2 className="section-title">By area</h2>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Area</th>
                    <th>Families served</th>
                  </tr>
                </thead>
                <tbody>
                  {AREAS.map((area) => (
                    <tr key={area}>
                      <td><strong>{area}</strong></td>
                      <td>{report.byArea[area]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h2 className="section-title">Stock used</h2>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Used</th>
                    <th>Unit</th>
                  </tr>
                </thead>
                <tbody>
                  {ITEMS.map((itemKey) => (
                    <tr key={itemKey}>
                      <td style={{ textTransform: "capitalize" }}><strong>{itemKey}</strong></td>
                      <td>{report.stockUsed[itemKey]}</td>
                      <td>{ITEM_UNITS[itemKey]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h2 className="section-title">
              Eligible families not served ({report.notServed.length})
            </h2>
            {report.notServed.length === 0 ? (
              <p className="page-subtitle">
                All eligible families have been served in {month} (or none registered yet).
              </p>
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>CNIC</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.notServed.map((cnic) => {
                      const family = desk.getFamily(cnic);
                      return (
                        <tr key={cnic}>
                          <td><strong>{family ? family.name : "Unknown"}</strong></td>
                          <td>{maskCnic(cnic)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </main>
    </>
  );
}
