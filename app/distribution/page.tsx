"use client";

import { FormEvent, useEffect, useState } from "react";
import Nav from "@/app/components/Nav";
import {
  buildDistributionHistoryCsv,
  filterPickerFamilies,
  getPackageReadiness,
  getTodayDistributionStats,
  getUnservedEligibleFamilies,
} from "@/lib/distribution-helpers";
import {
  createRationDesk,
  ITEM_UNITS,
  ITEMS,
  maskCnic,
  type DeskData,
  type Item,
} from "@/lib/ration-desk";

type IssuedSlip = {
  slip: string;
  familyName: string;
  maskedCnic: string;
  area: string;
  date: string;
  packageSize: "Small" | "Large";
  packageAmounts: Record<Item, number>;
};

type DistributionHistoryItem = {
  slip: string;
  cnic: string;
  date: string;
  package: Record<Item, number>;
};

function getHistoryFromData(data: DeskData | undefined): DistributionHistoryItem[] {
  if (!data || typeof data !== "object" || !("distributions" in data)) {
    return [];
  }
  const raw = (data as { distributions?: unknown }).distributions;
  return Array.isArray(raw) ? (raw as DistributionHistoryItem[]) : [];
}

function getTodayLocalIso(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const SELECTED_CNIC_KEY = "ration-desk-selected-cnic";

export default function DistributionPage() {
  const [cnicInput, setCnicInput] = useState("");
  const [selectedCnic, setSelectedCnic] = useState<string | null>(null);
  const [date, setDate] = useState(getTodayLocalIso);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [stock, setStock] = useState<Record<Item, number>>({
    flour: 0,
    rice: 0,
    sugar: 0,
    oil: 0,
    daal: 0,
  });
  const [lowItems, setLowItems] = useState<Item[]>([]);
  const [deskData, setDeskData] = useState<DeskData | undefined>(undefined);
  const [slip, setSlip] = useState<IssuedSlip | null>(null);
  const [copiedSlip, setCopiedSlip] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    try {
      const pendingCnic = window.sessionStorage.getItem(SELECTED_CNIC_KEY);
      if (pendingCnic) {
        window.sessionStorage.removeItem(SELECTED_CNIC_KEY);
        setSelectedCnic(pendingCnic);
        setCnicInput(maskCnic(pendingCnic));
      }
    } catch {
      // Ignore storage access errors
    }

    async function load() {
      try {
        const res = await fetch("/api/desk");
        const json = (await res.json()) as { ok: boolean; data?: DeskData; error?: string };
        if (json.ok && json.data) {
          setDeskData(json.data);
          const desk = createRationDesk(json.data);
          setStock(desk.getStock());
          setLowItems(desk.getLowStockItems());
        } else if (json.error) {
          setError(json.error);
        }
      } catch {
        setError("Could not load distribution data from database.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const desk = createRationDesk(deskData);
  const selectedMonth = date.slice(0, 7);
  const unservedEligible = getUnservedEligibleFamilies(deskData, selectedMonth);
  const todayStats = getTodayDistributionStats(deskData, getTodayLocalIso());
  const filteredPicker = filterPickerFamilies(unservedEligible, selectedCnic ? "" : cnicInput);
  const activeCnic = selectedCnic ?? cnicInput.trim();
  const selectedFamily = desk.getFamily(activeCnic);
  const readiness =
    selectedFamily && selectedFamily.status === "eligible"
      ? getPackageReadiness(selectedFamily.members, stock)
      : null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setPickerOpen(false);

    try {
      const cleanCnic = activeCnic;
      const res = await fetch("/api/distribute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cnic: cleanCnic, date }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        slip?: string;
        package?: Record<Item, number>;
        data?: DeskData;
        error?: string;
      };

      if (!json.ok || !json.slip || !json.package || !json.data) {
        setSlip(null);
        setError(json.error ?? "Could not distribute ration.");
        return;
      }

      setDeskData(json.data);
      const updatedDesk = createRationDesk(json.data);
      const family = updatedDesk.getFamily(cleanCnic);
      setStock(updatedDesk.getStock());
      setLowItems(updatedDesk.getLowStockItems());
      setError(null);
      setCopiedSlip(false);

      if (family) {
        setSlip({
          slip: json.slip,
          familyName: family.name,
          maskedCnic: maskCnic(family.cnic),
          area: family.area,
          date,
          packageSize: family.members <= 4 ? "Small" : "Large",
          packageAmounts: json.package,
        });
      }
      setSelectedCnic(null);
      setCnicInput("");
    } catch {
      setError("Network error while distributing ration.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCopySlip(slipNumber: string) {
    try {
      await navigator.clipboard.writeText(slipNumber);
      setCopiedSlip(true);
    } catch {
      setCopiedSlip(false);
    }
  }

  function handleDownloadSlipsCsv() {
    const csv = buildDistributionHistoryCsv(deskData);
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ration-slips-${selectedMonth}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <Nav />
      <main className="page-shell">
        <div className="page-header no-print">
          <h1 className="page-title">Distribution day</h1>
          <p className="page-subtitle">
            Click the CNIC box to pick an unserved eligible family for{" "}
            <strong>{selectedMonth}</strong>, or type a CNIC directly.
          </p>
        </div>

        {!loading && (
          <div className="stats-grid no-print" style={{ maxWidth: "560px", marginTop: 0 }}>
            <div className="stat-card">
              <span className="stat-label">Slips issued today</span>
              <strong className="stat-value">{todayStats.totalToday}</strong>
            </div>
            <div className="stat-card">
              <span className="stat-label">Small packages today</span>
              <strong className="stat-value">{todayStats.smallToday}</strong>
            </div>
            <div className="stat-card">
              <span className="stat-label">Large packages today</span>
              <strong className="stat-value">{todayStats.largeToday}</strong>
            </div>
          </div>
        )}

        {!loading && lowItems.length > 0 && (
          <div role="alert" className="alert alert-warn no-print">
            Low stock warning: <strong>{lowItems.join(", ")}</strong> (below 5 Large packages).
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-card no-print">
          <div style={{ position: "relative", display: "grid", gap: "5px" }}>
            <label htmlFor="dist-cnic" style={{ fontSize: "14px", fontWeight: 600 }}>
              Family CNIC ({unservedEligible.length} unserved eligible in {selectedMonth})
            </label>
            <input
              id="dist-cnic"
              className="input"
              type="text"
              autoComplete="off"
              value={cnicInput}
              onFocus={() => setPickerOpen(true)}
              onBlur={() => setPickerOpen(false)}
              onKeyDown={(e) => {
                if (e.key === "Escape") setPickerOpen(false);
              }}
              onChange={(e) => {
                setSelectedCnic(null);
                setCnicInput(e.target.value);
                setPickerOpen(true);
              }}
              placeholder="Click to choose or type 42101-1234567-1"
            />

            {pickerOpen && !loading && (
              <div
                role="listbox"
                aria-label="Unserved eligible families"
                style={{
                  position: "absolute",
                  top: "100%",
                  left: 0,
                  right: 0,
                  zIndex: 20,
                  marginTop: "6px",
                  maxHeight: "250px",
                  overflowY: "auto",
                  backgroundColor: "#ffffff",
                  border: "1px solid var(--border-strong)",
                  borderRadius: "10px",
                  boxShadow: "0 12px 28px rgba(15, 23, 42, 0.12)",
                }}
              >
                {unservedEligible.length === 0 ? (
                  <div style={{ padding: "12px", color: "var(--muted)", fontSize: "14px" }}>
                    All eligible families have already received ration this month.
                  </div>
                ) : filteredPicker.length === 0 ? (
                  <div style={{ padding: "12px", color: "var(--muted)", fontSize: "14px" }}>
                    No matching unserved eligible family.
                  </div>
                ) : (
                  filteredPicker.map((family) => {
                    const pkgLabel = family.members <= 4 ? "Small" : "Large";
                    return (
                      <button
                        key={family.cnic}
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setSelectedCnic(family.cnic);
                          setCnicInput(maskCnic(family.cnic));
                          setPickerOpen(false);
                        }}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          width: "100%",
                          textAlign: "left",
                          padding: "10px 12px",
                          border: "none",
                          borderBottom: "1px solid #f1f5f9",
                          backgroundColor: "#ffffff",
                          cursor: "pointer",
                        }}
                      >
                        <span>
                          <strong>{family.name}</strong> · {maskCnic(family.cnic)}
                          <br />
                          <small style={{ color: "var(--muted)" }}>
                            {family.area} · {family.members} members
                          </small>
                        </span>
                        <span className="badge badge-info">{pkgLabel}</span>
                      </button>
                    );
                  })
                )}
              </div>
            )}
          </div>

          <label className="field">
            <span>Date</span>
            <input
              className="input"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>

          <button type="submit" disabled={submitting} className="btn btn-primary">
            {submitting ? "Checking..." : "Give ration"}
          </button>
        </form>

        {readiness && selectedFamily && (
          <section
            aria-label="Package readiness preview"
            className="card no-print"
            style={{ maxWidth: "500px", marginBottom: "20px", background: "var(--surface-subtle)" }}
          >
            <strong>
              Preview for {selectedFamily.name} ({maskCnic(selectedFamily.cnic)}) —{" "}
              {readiness.size} package
            </strong>
            <ul style={{ marginBottom: 0 }}>
              {readiness.items.map((row) => (
                <li
                  key={row.item}
                  style={{
                    color: row.short ? "var(--danger)" : "var(--ink)",
                    fontWeight: row.short ? 600 : 400,
                  }}
                >
                  {row.item}: need {row.needed} {ITEM_UNITS[row.item]} (in stock: {row.available})
                  {row.short ? " — SHORT" : ""}
                </li>
              ))}
            </ul>
          </section>
        )}

        {error && (
          <div role="status" className="alert alert-error no-print">
            {error}
          </div>
        )}

        {slip && (
          <section aria-label="Ration slip" className="slip-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h2 style={{ margin: 0, fontSize: "20px" }}>Ration slip: {slip.slip}</h2>
              <span className="badge badge-ok">{slip.packageSize}</span>
            </div>
            <hr className="slip-divider" />
            <div className="form-grid-2" style={{ fontSize: "14px", gap: "8px" }}>
              <div><strong>Family:</strong> {slip.familyName}</div>
              <div><strong>CNIC:</strong> {slip.maskedCnic}</div>
              <div><strong>Area:</strong> {slip.area}</div>
              <div><strong>Date:</strong> {slip.date}</div>
            </div>
            <hr className="slip-divider" />
            <ul style={{ margin: "0 0 8px", paddingLeft: "18px", fontSize: "14px" }}>
              {ITEMS.map((itemKey) => (
                <li key={itemKey}>
                  <strong style={{ textTransform: "capitalize" }}>{itemKey}:</strong>{" "}
                  {slip.packageAmounts[itemKey]} {ITEM_UNITS[itemKey]}
                </li>
              ))}
            </ul>
            <div className="no-print" style={{ display: "flex", gap: "8px", marginTop: "14px" }}>
              <button
                type="button"
                onClick={() => handleCopySlip(slip.slip)}
                className="btn btn-outline btn-sm"
              >
                {copiedSlip ? "Copied!" : "Copy Slip #"}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="btn btn-success btn-sm"
              >
                Print Slip
              </button>
            </div>
          </section>
        )}

        <div className="no-print">
          <h2 className="section-title">Current stock</h2>
          {loading ? (
            <p className="page-subtitle">Loading stock...</p>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Remaining</th>
                    <th>Unit</th>
                  </tr>
                </thead>
                <tbody>
                  {ITEMS.map((itemKey) => (
                    <tr key={itemKey}>
                      <td style={{ textTransform: "capitalize" }}><strong>{itemKey}</strong></td>
                      <td>{stock[itemKey]}</td>
                      <td>{ITEM_UNITS[itemKey]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "12px",
              flexWrap: "wrap",
            }}
          >
            <h2 className="section-title">Recent ration slips</h2>
            {!loading && getHistoryFromData(deskData).length > 0 && (
              <button
                type="button"
                onClick={handleDownloadSlipsCsv}
                className="btn btn-outline btn-sm"
              >
                Download Slips CSV
              </button>
            )}
          </div>
          {loading ? (
            <p className="page-subtitle">Loading history...</p>
          ) : (() => {
            const history = [...getHistoryFromData(deskData)].reverse();
            if (history.length === 0) {
              return <p className="page-subtitle">No rations distributed yet.</p>;
            }
            return (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Slip</th>
                      <th>Family</th>
                      <th>CNIC</th>
                      <th>Area</th>
                      <th>Date</th>
                      <th>Package</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((entry) => {
                      const family = desk.getFamily(entry.cnic);
                      const size = entry.package.flour >= 20 ? "Large" : "Small";
                      return (
                        <tr key={entry.slip}>
                          <td><strong>{entry.slip}</strong></td>
                          <td>{family ? family.name : "Unknown"}</td>
                          <td>{maskCnic(entry.cnic)}</td>
                          <td>{family ? family.area : "—"}</td>
                          <td>{entry.date}</td>
                          <td><span className="badge badge-info">{size}</span></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            );
          })()}
        </div>
      </main>
    </>
  );
}
