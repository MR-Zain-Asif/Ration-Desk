"use client";

import { FormEvent, useEffect, useState } from "react";
import Nav from "@/app/components/Nav";
import { getPackageCapacity, getRestockNeeded } from "@/lib/distribution-helpers";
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

export default function StockPage() {
  const [item, setItem] = useState<string>(ITEMS[0]);
  const [quantity, setQuantity] = useState("");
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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);

    try {
      const parsedQty = quantity.trim() === "" ? Number.NaN : Number(quantity);
      const res = await fetch("/api/stock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ item, quantity: parsedQty }),
      });
      const json = (await res.json()) as { ok: boolean; data?: DeskData; error?: string };

      if (!json.ok || !json.data) {
        setMessage({ type: "error", text: json.error ?? "Failed to add stock." });
        return;
      }

      const desk = createRationDesk(json.data);
      setStock(desk.getStock());
      setLowItems(desk.getLowStockItems());
      setMessage({
        type: "success",
        text: `Added ${parsedQty} ${ITEM_UNITS[item as Item]} of ${item}.`,
      });
      setQuantity("");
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
            Track the 5 ration items and restock before items run low.
          </p>
        </div>

        {!loading && lowItems.length > 0 && (
          <div role="alert" className="alert alert-warn">
            Low stock warning: <strong>{lowItems.join(", ")}</strong> (below 5 Large packages).
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-card">
          <label className="field">
            <span>Item</span>
            <select className="select" value={item} onChange={(e) => setItem(e.target.value)}>
              {ITEMS.map((itemOption) => (
                <option key={itemOption} value={itemOption}>
                  {itemOption} ({ITEM_UNITS[itemOption]})
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Quantity to add</span>
            <input
              className="input"
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="Whole number > 0"
            />
          </label>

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
                  <th>Unit</th>
                  <th>Min target (5 Large)</th>
                  <th>Status</th>
                  <th>Restock needed</th>
                </tr>
              </thead>
              <tbody>
                {ITEMS.map((itemKey) => {
                  const target = LOW_STOCK_THRESHOLDS[itemKey];
                  const isLow = stock[itemKey] < target;
                  const needed = restockNeeded[itemKey];
                  return (
                    <tr key={itemKey}>
                      <td style={{ textTransform: "capitalize" }}><strong>{itemKey}</strong></td>
                      <td>{stock[itemKey]}</td>
                      <td>{ITEM_UNITS[itemKey]}</td>
                      <td>{target}</td>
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
                            onClick={() => {
                              setItem(itemKey);
                              setQuantity(String(needed));
                            }}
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
