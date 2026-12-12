"use client";

import { FormEvent, useEffect, useState } from "react";
import Nav from "@/app/components/Nav";
import {
  filterPickerFamilies,
  getPackageReadiness,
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

export default function DistributionPage() {
  const [cnic, setCnic] = useState("");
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
    const queryCnic = new URLSearchParams(window.location.search).get("cnic");
    if (queryCnic) {
      setCnic(queryCnic);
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
  const filteredPicker = filterPickerFamilies(unservedEligible, cnic);
  const selectedFamily = desk.getFamily(cnic.trim());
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
      const cleanCnic = cnic.trim();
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
      setCnic("");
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

  return (
    <main>
      <Nav />
      <h1>Distribution day</h1>
      <p>
        Click the CNIC box to pick an unserved eligible family for{" "}
        <strong>{selectedMonth}</strong>, or type a CNIC directly.
      </p>

      {!loading && lowItems.length > 0 && (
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
          Low stock warning: {lowItems.join(", ")} (below 5 Large packages).
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        style={{
          display: "grid",
          gap: "12px",
          maxWidth: "480px",
          padding: "16px",
          border: "1px solid #d7dce3",
          borderRadius: "8px",
          marginBottom: "20px",
        }}
      >
        <div style={{ position: "relative", display: "grid", gap: "4px" }}>
          <label htmlFor="dist-cnic">
            Family CNIC ({unservedEligible.length} unserved eligible in {selectedMonth})
          </label>
          <input
            id="dist-cnic"
            type="text"
            autoComplete="off"
            value={cnic}
            onFocus={() => setPickerOpen(true)}
            onBlur={() => setPickerOpen(false)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setPickerOpen(false);
            }}
            onChange={(e) => {
              setCnic(e.target.value);
              setPickerOpen(true);
            }}
            placeholder="Click to choose or type 42101-1234567-1"
            style={{ padding: "8px" }}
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
                marginTop: "4px",
                maxHeight: "240px",
                overflowY: "auto",
                backgroundColor: "#ffffff",
                border: "1px solid #b8c4d0",
                borderRadius: "6px",
                boxShadow: "0 6px 18px rgba(0,0,0,0.12)",
              }}
            >
              {unservedEligible.length === 0 ? (
                <div style={{ padding: "10px 12px", color: "#52606d", fontSize: "14px" }}>
                  All eligible families have already received ration this month.
                </div>
              ) : filteredPicker.length === 0 ? (
                <div style={{ padding: "10px 12px", color: "#52606d", fontSize: "14px" }}>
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
                        setCnic(family.cnic);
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
                        borderBottom: "1px solid #eef2f6",
                        backgroundColor: "#ffffff",
                        cursor: "pointer",
                      }}
                    >
                      <span>
                        <strong>{family.name}</strong> · {maskCnic(family.cnic)}
                        <br />
                        <small style={{ color: "#52606d" }}>
                          {family.area} · {family.members} members
                        </small>
                      </span>
                      <span
                        style={{
                          fontSize: "12px",
                          fontWeight: 600,
                          padding: "2px 8px",
                          borderRadius: "12px",
                          backgroundColor: "#e6f0f8",
                          color: "#124e78",
                        }}
                      >
                        {pkgLabel}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          )}
        </div>

        <label style={{ display: "grid", gap: "4px" }}>
          <span>Date</span>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            style={{ padding: "8px" }}
          />
        </label>

        <button
          type="submit"
          disabled={submitting}
          style={{
            padding: "10px 16px",
            backgroundColor: "#124e78",
            color: "#ffffff",
            border: "none",
            borderRadius: "6px",
            fontWeight: 600,
            cursor: submitting ? "wait" : "pointer",
          }}
        >
          {submitting ? "Checking..." : "Give ration"}
        </button>
      </form>

      {readiness && selectedFamily && (
        <section
          aria-label="Package readiness preview"
          style={{
            padding: "12px 16px",
            marginBottom: "20px",
            borderRadius: "8px",
            border: "1px solid #d7dce3",
            backgroundColor: "#f8fafc",
            maxWidth: "480px",
          }}
        >
          <strong>
            Preview for {selectedFamily.name} ({maskCnic(selectedFamily.cnic)}) —{" "}
            {readiness.size} package
          </strong>
          <ul style={{ marginBottom: 0 }}>
            {readiness.items.map((row) => (
              <li
                key={row.item}
                style={{ color: row.short ? "#b42318" : "#1c2430", fontWeight: row.short ? 600 : 400 }}
              >
                {row.item}: need {row.needed} {ITEM_UNITS[row.item]} (in stock: {row.available})
                {row.short ? " — SHORT" : ""}
              </li>
            ))}
          </ul>
        </section>
      )}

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

      {slip && (
        <section
          aria-label="Ration slip"
          style={{
            padding: "16px",
            marginBottom: "24px",
            borderRadius: "8px",
            backgroundColor: "#e8f5e9",
            border: "1px solid #a5d6a7",
            maxWidth: "480px",
          }}
        >
          <h2 style={{ marginTop: 0 }}>Ration slip: {slip.slip}</h2>
          <p><strong>Family:</strong> {slip.familyName}</p>
          <p><strong>CNIC:</strong> {slip.maskedCnic}</p>
          <p><strong>Area:</strong> {slip.area}</p>
          <p><strong>Date:</strong> {slip.date}</p>
          <p><strong>Package:</strong> {slip.packageSize}</p>
          <ul>
            {ITEMS.map((itemKey) => (
              <li key={itemKey}>
                {itemKey}: {slip.packageAmounts[itemKey]} {ITEM_UNITS[itemKey]}
              </li>
            ))}
          </ul>
          <div style={{ display: "flex", gap: "8px", marginTop: "12px" }}>
            <button
              type="button"
              onClick={() => handleCopySlip(slip.slip)}
              style={{
                padding: "6px 12px",
                borderRadius: "4px",
                border: "1px solid #2e7d32",
                backgroundColor: "#ffffff",
                cursor: "pointer",
              }}
            >
              {copiedSlip ? "Copied!" : "Copy Slip #"}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              style={{
                padding: "6px 12px",
                borderRadius: "4px",
                border: "none",
                backgroundColor: "#1b5e20",
                color: "#ffffff",
                cursor: "pointer",
              }}
            >
              Print Slip
            </button>
          </div>
        </section>
      )}

      <h2>Current stock</h2>
      {loading ? (
        <p>Loading stock...</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: "24px" }}>
          <thead>
            <tr style={{ textAlign: "left", borderBottom: "2px solid #d7dce3" }}>
              <th style={{ padding: "8px" }}>Item</th>
              <th style={{ padding: "8px" }}>Remaining</th>
              <th style={{ padding: "8px" }}>Unit</th>
            </tr>
          </thead>
          <tbody>
            {ITEMS.map((itemKey) => (
              <tr key={itemKey} style={{ borderBottom: "1px solid #e6ebf1" }}>
                <td style={{ padding: "8px", textTransform: "capitalize" }}>{itemKey}</td>
                <td style={{ padding: "8px" }}>{stock[itemKey]}</td>
                <td style={{ padding: "8px" }}>{ITEM_UNITS[itemKey]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <h2>Recent ration slips</h2>
      {loading ? (
        <p>Loading history...</p>
      ) : (() => {
        const history = [...getHistoryFromData(deskData)].reverse();
        if (history.length === 0) {
          return <p>No rations distributed yet.</p>;
        }
        return (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "2px solid #d7dce3" }}>
                <th style={{ padding: "8px" }}>Slip</th>
                <th style={{ padding: "8px" }}>Family</th>
                <th style={{ padding: "8px" }}>CNIC</th>
                <th style={{ padding: "8px" }}>Area</th>
                <th style={{ padding: "8px" }}>Date</th>
                <th style={{ padding: "8px" }}>Package</th>
              </tr>
            </thead>
            <tbody>
              {history.map((entry) => {
                const family = desk.getFamily(entry.cnic);
                const size = entry.package.flour >= 20 ? "Large" : "Small";
                return (
                  <tr key={entry.slip} style={{ borderBottom: "1px solid #e6ebf1" }}>
                    <td style={{ padding: "8px", fontWeight: 600 }}>{entry.slip}</td>
                    <td style={{ padding: "8px" }}>{family ? family.name : "Unknown"}</td>
                    <td style={{ padding: "8px" }}>{maskCnic(entry.cnic)}</td>
                    <td style={{ padding: "8px" }}>{family ? family.area : "—"}</td>
                    <td style={{ padding: "8px" }}>{entry.date}</td>
                    <td style={{ padding: "8px" }}>{size}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        );
      })()}
    </main>
  );
}
