"use client";

import { FormEvent, useEffect, useState } from "react";
import Nav from "@/app/components/Nav";
import {
  createRationDesk,
  ITEM_UNITS,
  ITEMS,
  maskCnic,
  type Item,
} from "@/lib/ration-desk";
import { loadDeskData, saveDeskData } from "@/lib/storage";

type IssuedSlip = {
  slip: string;
  familyName: string;
  maskedCnic: string;
  area: string;
  date: string;
  packageSize: "Small" | "Large";
  packageAmounts: Record<Item, number>;
};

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
  const [stock, setStock] = useState<Record<Item, number>>({
    flour: 0,
    rice: 0,
    sugar: 0,
    oil: 0,
    daal: 0,
  });
  const [lowItems, setLowItems] = useState<Item[]>([]);
  const [slip, setSlip] = useState<IssuedSlip | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const desk = createRationDesk(loadDeskData());
    setStock(desk.getStock());
    setLowItems(desk.getLowStockItems());
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const desk = createRationDesk(loadDeskData());
    const result = desk.distribute(cnic.trim(), date);

    if (!result.ok) {
      setSlip(null);
      setError(result.error);
      return;
    }

    const family = desk.getFamily(cnic.trim());
    saveDeskData(desk.getData());
    setStock(desk.getStock());
    setLowItems(desk.getLowStockItems());
    setError(null);

    if (family) {
      setSlip({
        slip: result.slip,
        familyName: family.name,
        maskedCnic: maskCnic(family.cnic),
        area: family.area,
        date,
        packageSize: family.members <= 4 ? "Small" : "Large",
        packageAmounts: result.package,
      });
    }
    setCnic("");
  }

  return (
    <main>
      <Nav />
      <h1>Distribution day</h1>
      <p>Give a registered eligible family its monthly ration and issue a slip number.</p>

      {lowItems.length > 0 && (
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
          <span>Family CNIC</span>
          <input
            type="text"
            value={cnic}
            onChange={(e) => setCnic(e.target.value)}
            placeholder="42101-1234567-1"
            style={{ padding: "8px" }}
          />
        </label>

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
          Give ration
        </button>
      </form>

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
            maxWidth: "460px",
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
        </section>
      )}

      <h2>Current stock</h2>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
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
    </main>
  );
}
