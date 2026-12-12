"use client";

import { FormEvent, useEffect, useState } from "react";
import Nav from "@/app/components/Nav";
import { getPackageCapacity } from "@/lib/distribution-helpers";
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

  return (
    <main>
      <Nav />
      <h1>Stock</h1>
      <p>Track the 5 ration items and restock before items run low.</p>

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
          maxWidth: "420px",
          padding: "16px",
          border: "1px solid #d7dce3",
          borderRadius: "8px",
          marginBottom: "24px",
        }}
      >
        <label style={{ display: "grid", gap: "4px" }}>
          <span>Item</span>
          <select value={item} onChange={(e) => setItem(e.target.value)} style={{ padding: "8px" }}>
            {ITEMS.map((itemOption) => (
              <option key={itemOption} value={itemOption}>
                {itemOption} ({ITEM_UNITS[itemOption]})
              </option>
            ))}
          </select>
        </label>

        <label style={{ display: "grid", gap: "4px" }}>
          <span>Quantity to add</span>
          <input
            type="number"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            placeholder="Whole number > 0"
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
          {submitting ? "Saving..." : "Add stock"}
        </button>
      </form>

      {message && (
        <div
          role="status"
          style={{
            padding: "12px",
            marginBottom: "20px",
            borderRadius: "6px",
            backgroundColor: message.type === "success" ? "#e8f5e9" : "#fdecea",
            color: message.type === "success" ? "#1b5e20" : "#8a1c1c",
            border: `1px solid ${message.type === "success" ? "#a5d6a7" : "#f5c2c7"}`,
          }}
        >
          {message.text}
        </div>
      )}

      <h2>Current stock</h2>
      {!loading && (() => {
        const capacity = getPackageCapacity(stock);
        return (
          <div
            style={{
              padding: "10px 14px",
              marginBottom: "12px",
              borderRadius: "6px",
              border: "1px solid #d7dce3",
              backgroundColor: "#f8fafc",
              display: "inline-block",
            }}
          >
            <strong>Ready to distribute:</strong> {capacity.small} Small packages or{" "}
            {capacity.large} Large packages
          </div>
        );
      })()}
      {loading ? (
        <p>Loading stock...</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: "24px" }}>
          <thead>
            <tr style={{ textAlign: "left", borderBottom: "2px solid #d7dce3" }}>
              <th style={{ padding: "8px" }}>Item</th>
              <th style={{ padding: "8px" }}>Amount</th>
              <th style={{ padding: "8px" }}>Unit</th>
              <th style={{ padding: "8px" }}>Min target (5 Large)</th>
              <th style={{ padding: "8px" }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {ITEMS.map((itemKey) => {
              const target = LOW_STOCK_THRESHOLDS[itemKey];
              const isLow = stock[itemKey] < target;
              return (
                <tr key={itemKey} style={{ borderBottom: "1px solid #e6ebf1" }}>
                  <td style={{ padding: "8px", textTransform: "capitalize" }}>{itemKey}</td>
                  <td style={{ padding: "8px" }}>{stock[itemKey]}</td>
                  <td style={{ padding: "8px" }}>{ITEM_UNITS[itemKey]}</td>
                  <td style={{ padding: "8px" }}>{target}</td>
                  <td style={{ padding: "8px" }}>
                    <span
                      style={{
                        padding: "2px 8px",
                        borderRadius: "12px",
                        fontSize: "12px",
                        fontWeight: 600,
                        backgroundColor: isLow ? "#fdecea" : "#e8f5e9",
                        color: isLow ? "#8a1c1c" : "#1b5e20",
                      }}
                    >
                      {isLow ? "LOW" : "OK"}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}

      <h2>Package sizes</h2>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ textAlign: "left", borderBottom: "2px solid #d7dce3" }}>
            <th style={{ padding: "8px" }}>Package</th>
            <th style={{ padding: "8px" }}>Family size</th>
            {ITEMS.map((itemKey) => (
              <th key={itemKey} style={{ padding: "8px", textTransform: "capitalize" }}>
                {itemKey} ({ITEM_UNITS[itemKey]})
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr style={{ borderBottom: "1px solid #e6ebf1" }}>
            <td style={{ padding: "8px", fontWeight: 600 }}>Small</td>
            <td style={{ padding: "8px" }}>1 to 4 members</td>
            {ITEMS.map((itemKey) => (
              <td key={itemKey} style={{ padding: "8px" }}>
                {SMALL_PACKAGE[itemKey]}
              </td>
            ))}
          </tr>
          <tr style={{ borderBottom: "1px solid #e6ebf1" }}>
            <td style={{ padding: "8px", fontWeight: 600 }}>Large</td>
            <td style={{ padding: "8px" }}>5 or more members</td>
            {ITEMS.map((itemKey) => (
              <td key={itemKey} style={{ padding: "8px" }}>
                {LARGE_PACKAGE[itemKey]}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </main>
  );
}
