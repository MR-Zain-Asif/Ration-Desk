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
    <main>
      <Nav />
      <h1>Monthly report</h1>
      <p>View families served, area breakdown, stock used, and unserved eligible families.</p>

      {error && (
        <div
          role="status"
          style={{
            padding: "12px",
            marginBottom: "20px",
            borderRadius: "6px",
            backgroundColor: "#fdecea",
            color: "#8a1c1c",
            border: "1px solid #f5c2c7",
          }}
        >
          {error}
        </div>
      )}

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "12px",
          alignItems: "center",
          marginBottom: "20px",
        }}
      >
        <label style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span>Month:</span>
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            style={{ padding: "8px" }}
          />
        </label>

        <button
          type="button"
          onClick={handleDownloadCsv}
          disabled={loading}
          style={{
            padding: "10px 16px",
            backgroundColor: "#124e78",
            color: "#ffffff",
            border: "none",
            borderRadius: "6px",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Download CSV
        </button>
      </div>

      {loading ? (
        <p>Loading report...</p>
      ) : (
        <>
          <section
            style={{
              padding: "12px 16px",
              border: "1px solid #d7dce3",
              borderRadius: "8px",
              marginBottom: "24px",
              maxWidth: "320px",
            }}
          >
            <strong>Families served ({month}):</strong> {report.familiesServed}
          </section>

          <h2>By area</h2>
          <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: "24px" }}>
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "2px solid #d7dce3" }}>
                <th style={{ padding: "8px" }}>Area</th>
                <th style={{ padding: "8px" }}>Families served</th>
              </tr>
            </thead>
            <tbody>
              {AREAS.map((area) => (
                <tr key={area} style={{ borderBottom: "1px solid #e6ebf1" }}>
                  <td style={{ padding: "8px" }}>{area}</td>
                  <td style={{ padding: "8px" }}>{report.byArea[area]}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <h2>Stock used</h2>
          <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: "24px" }}>
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "2px solid #d7dce3" }}>
                <th style={{ padding: "8px" }}>Item</th>
                <th style={{ padding: "8px" }}>Used</th>
                <th style={{ padding: "8px" }}>Unit</th>
              </tr>
            </thead>
            <tbody>
              {ITEMS.map((itemKey) => (
                <tr key={itemKey} style={{ borderBottom: "1px solid #e6ebf1" }}>
                  <td style={{ padding: "8px", textTransform: "capitalize" }}>{itemKey}</td>
                  <td style={{ padding: "8px" }}>{report.stockUsed[itemKey]}</td>
                  <td style={{ padding: "8px" }}>{ITEM_UNITS[itemKey]}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <h2>Eligible families not served ({report.notServed.length})</h2>
          {report.notServed.length === 0 ? (
            <p>All eligible families have been served in {month} (or none registered yet).</p>
          ) : (
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ textAlign: "left", borderBottom: "2px solid #d7dce3" }}>
                  <th style={{ padding: "8px" }}>Name</th>
                  <th style={{ padding: "8px" }}>CNIC</th>
                </tr>
              </thead>
              <tbody>
                {report.notServed.map((cnic) => {
                  const family = desk.getFamily(cnic);
                  return (
                    <tr key={cnic} style={{ borderBottom: "1px solid #e6ebf1" }}>
                      <td style={{ padding: "8px" }}>{family ? family.name : "Unknown"}</td>
                      <td style={{ padding: "8px" }}>{maskCnic(cnic)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </>
      )}
    </main>
  );
}
