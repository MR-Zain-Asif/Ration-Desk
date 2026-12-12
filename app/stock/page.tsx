"use client";

import { FormEvent, useEffect, useState } from "react";
import Nav from "@/app/components/Nav";
import {
  getPackageCapacity,
  getPresetBundleQuantities,
  getRestockNeeded,
} from "@/lib/distribution-helpers";
import {
  createRationDesk,
  ITEM_UNITS,
  ITEMS,
  LARGE_PACKAGE,
  LOW_STOCK_THRESHOLDS,
  SMALL_PACKAGE,
  type DeskData,
  type Item,
} from "@/lib/ration-desk";

type StockDraft = Record<Item, string>;

const EMPTY_DRAFT: StockDraft = {
  flour: "",
  rice: "",
  sugar: "",
  oil: "",
  daal: "",
};

export default function StockPage() {
  const [draft, setDraft] = useState<StockDraft>(EMPTY_DRAFT);
  const [stock, setStock] = useState<Record<Item, number>>({
    flour: 0,
    rice: 0,
    sugar: 0,
    oil: 0,
    daal: 0,
  });
  const [lowItems, setLowItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/desk");
        const json = (await res.json()) as { ok: boolean; data?: DeskData; error?: string };
        if (json.ok && json.data) {
          const desk = createRationDesk(json.data);
          setStock(desk.getStock());
          setLowItems(desk.getLowStockItems());
        } else if (json.error) {
          setMessage({ type: "error", text: json.error });
        }
      } catch {
        setMessage({ type: "error", text: "Could not load stock from database." });
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  function applyPreset(quantities: Record<Item, number>) {
    const nextDraft: StockDraft = { ...EMPTY_DRAFT };
    for (const itemKey of ITEMS) {
      nextDraft[itemKey] = quantities[itemKey] > 0 ? String(quantities[itemKey]) : "";
    }
    setDraft(nextDraft);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const entries: Array<{ item: Item; quantity: number }> = [];
    for (const itemKey of ITEMS) {
      const raw = draft[itemKey].trim();
      if (raw === "") continue;
      const qty = Number(raw);
      if (!Number.isInteger(qty) || qty <= 0) {
        setMessage({
          type: "error",
          text: `${itemKey}: quantity must be a whole number greater than 0.`,
        });
        return;
      }
      entries.push({ item: itemKey, quantity: qty });
    }

    if (entries.length === 0) {
      setMessage({ type: "error", text: "Enter at least one quantity to add." });
      return;
    }

    setSubmitting(true);
    setMessage(null);

    try {
      let latestData: DeskData | undefined;
      const addedLabels: string[] = [];

      for (const entry of entries) {
        const res = await fetch("/api/stock", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(entry),
        });
        const json = (await res.json()) as { ok: boolean; data?: DeskData; error?: string };
        if (!json.ok || !json.data) {
          setMessage({
            type: "error",
            text: json.error ?? `Failed to add ${entry.item}.`,
          });
          return;
        }
        latestData = json.data;
        addedLabels.push(`${entry.item} +${entry.quantity} ${ITEM_UNITS[entry.item]}`);
      }

      if (latestData) {
        const desk = createRationDesk(latestData);
        setStock(desk.getStock());
        setLowItems(desk.getLowStockItems());
      }
      setDraft(EMPTY_DRAFT);
      setMessage({ type: "success", text: `Stock updated: ${addedLabels.join(", ")}.` });
    } catch {
      setMessage({ type: "error", text: "Network error while saving stock." });
    } finally {
      setSubmitting(false);
    }
  }

  const capacity = getPackageCapacity(stock);
  const restockNeeded = getRestockNeeded(stock);

  return (
    <>
      <Nav />
      <main className="page-shell">
        <div className="page-header">
          <h1 className="page-title">Stock</h1>
          <p className="page-subtitle">
            Enter incoming quantities next to each item name and save all items at once.
          </p>
        </div>

        {!loading && lowItems.length > 0 && (
          <div role="alert" className="alert alert-warn">
            Low stock warning: <strong>{lowItems.join(", ")}</strong> (below 5 Large packages).
          </div>
        )}

        <form onSubmit={handleSubmit} className="card" style={{ marginBottom: "22px" }}>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "10px",
              marginBottom: "14px",
            }}
          >
            <strong style={{ fontSize: "15px" }}>Add incoming stock</strong>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => applyPreset(getPresetBundleQuantities("small", 10))}
              >
                +10 Small Packages
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => applyPreset(getPresetBundleQuantities("large", 10))}
              >
                +10 Large Packages
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => applyPreset(restockNeeded)}
              >
                Fill Low to Target
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setDraft(EMPTY_DRAFT)}
              >
                Clear
              </button>
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(185px, 1fr))",
              gap: "12px",
              marginBottom: "16px",
            }}
          >
            {ITEMS.map((itemKey) => (
              <label
                key={itemKey}
                style={{
                  display: "grid",
                  gap: "6px",
                  padding: "12px",
                  borderRadius: "10px",
                  border: "1px solid var(--border)",
                  backgroundColor: "var(--surface-subtle)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px" }}>
                  <strong style={{ textTransform: "capitalize" }}>{itemKey}</strong>
                  <span style={{ color: "var(--muted)", fontSize: "12px" }}>
                    Now: {stock[itemKey]} {ITEM_UNITS[itemKey]}
                  </span>
                </div>
                <input
                  className="input"
                  type="number"
                  min={1}
                  step={1}
                  value={draft[itemKey]}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, [itemKey]: e.target.value }))
                  }
                  placeholder={`Add ${ITEM_UNITS[itemKey]}`}
                />
              </label>
            ))}
          </div>

          <button type="submit" disabled={submitting} className="btn btn-primary">
            {submitting ? "Saving..." : "Add stock"}
          </button>
        </form>

        {message && (
          <div
            role="status"
            className={`alert ${message.type === "success" ? "alert-success" : "alert-error"}`}
          >
            {message.text}
          </div>
        )}

        <h2 className="section-title">Current stock</h2>
        {!loading && (
          <div className="stats-grid" style={{ maxWidth: "460px", marginTop: "8px" }}>
            <div className="stat-card">
              <span className="stat-label">Small packages ready</span>
              <strong className="stat-value">{capacity.small}</strong>
            </div>
            <div className="stat-card">
              <span className="stat-label">Large packages ready</span>
              <strong className="stat-value">{capacity.large}</strong>
            </div>
          </div>
        )}

        {loading ? (
          <p className="page-subtitle">Loading stock...</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Amount</th>
                  <th>Min target (5 Large)</th>
                  <th>Stock level</th>
                  <th>Status</th>
                  <th>Restock needed</th>
                </tr>
              </thead>
              <tbody>
                {ITEMS.map((itemKey) => {
                  const target = LOW_STOCK_THRESHOLDS[itemKey];
                  const isLow = stock[itemKey] < target;
                  const needed = restockNeeded[itemKey];
                  const pct = Math.min(100, Math.round((stock[itemKey] / target) * 100));
                  return (
                    <tr key={itemKey}>
                      <td style={{ textTransform: "capitalize" }}><strong>{itemKey}</strong></td>
                      <td>
                        {stock[itemKey]} {ITEM_UNITS[itemKey]}
                      </td>
                      <td>
                        {target} {ITEM_UNITS[itemKey]}
                      </td>
                      <td style={{ minWidth: "150px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <div
                            style={{
                              flex: 1,
                              height: "8px",
                              borderRadius: "999px",
                              backgroundColor: "#e2e8f0",
                              overflow: "hidden",
                            }}
                          >
                            <div
                              style={{
                                width: `${pct}%`,
                                height: "100%",
                                backgroundColor: isLow ? "var(--danger)" : "var(--success)",
                              }}
                            />
                          </div>
                          <span style={{ fontSize: "12px", color: "var(--muted)" }}>{pct}%</span>
                        </div>
                      </td>
                      <td>
                        <span className={`badge ${isLow ? "badge-danger" : "badge-ok"}`}>
                          {isLow ? "LOW" : "OK"}
                        </span>
                      </td>
                      <td>
                        {needed > 0 ? (
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() =>
                              setDraft((prev) => ({ ...prev, [itemKey]: String(needed) }))
                            }
                          >
                            +{needed} {ITEM_UNITS[itemKey]} (Prefill)
                          </button>
                        ) : (
                          <span>—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <h2 className="section-title">Package sizes</h2>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Package</th>
                <th>Family size</th>
                {ITEMS.map((itemKey) => (
                  <th key={itemKey} style={{ textTransform: "capitalize" }}>
                    {itemKey} ({ITEM_UNITS[itemKey]})
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Small</strong></td>
                <td>1 to 4 members</td>
                {ITEMS.map((itemKey) => (
                  <td key={itemKey}>{SMALL_PACKAGE[itemKey]}</td>
                ))}
              </tr>
              <tr>
                <td><strong>Large</strong></td>
                <td>5 or more members</td>
                {ITEMS.map((itemKey) => (
                  <td key={itemKey}>{LARGE_PACKAGE[itemKey]}</td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </main>
    </>
  );
}
