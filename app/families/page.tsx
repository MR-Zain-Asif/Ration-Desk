"use client";

import { FormEvent, useEffect, useState } from "react";
import Nav from "@/app/components/Nav";
import {
  AREAS,
  createRationDesk,
  maskCnic,
  type Family,
  type Status,
} from "@/lib/ration-desk";
import { getStoredFamilies, loadDeskData, saveDeskData } from "@/lib/storage";

function formatStatusLabel(status: Status): string {
  if (status === "not_eligible") {
    return "not eligible";
  }
  return status;
}

export default function FamiliesPage() {
  const [name, setName] = useState("");
  const [cnic, setCnic] = useState("");
  const [phone, setPhone] = useState("");
  const [area, setArea] = useState<string>(AREAS[0]);
  const [members, setMembers] = useState("");
  const [income, setIncome] = useState("");
  const [families, setFamilies] = useState<Family[]>([]);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    const desk = createRationDesk(loadDeskData());
    setFamilies(getStoredFamilies(desk.getData()));
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsedMembers = members.trim() === "" ? Number.NaN : Number(members);
    const parsedIncome = income.trim() === "" ? Number.NaN : Number(income);

    const desk = createRationDesk(loadDeskData());
    const result = desk.registerFamily({
      name,
      cnic,
      phone,
      area,
      members: parsedMembers,
      income: parsedIncome,
    });

    if (!result.ok) {
      setMessage({ type: "error", text: result.error });
      return;
    }

    const updatedData = desk.getData();
    saveDeskData(updatedData);
    setFamilies(getStoredFamilies(updatedData));
    setMessage({
      type: "success",
      text: `Family registered. Eligibility status: ${formatStatusLabel(result.status)}.`,
    });

    setName("");
    setCnic("");
    setPhone("");
    setMembers("");
    setIncome("");
  }

  return (
    <main>
      <Nav />
      <h1>Families</h1>
      <p>Register a family and check its monthly ration eligibility.</p>

      <form
        onSubmit={handleSubmit}
        style={{
          display: "grid",
          gap: "12px",
          maxWidth: "460px",
          padding: "16px",
          border: "1px solid #d7dce3",
          borderRadius: "8px",
          marginBottom: "24px",
        }}
      >
        <label style={{ display: "grid", gap: "4px" }}>
          <span>Head of family name</span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Rashid Ali"
            style={{ padding: "8px" }}
          />
        </label>

        <label style={{ display: "grid", gap: "4px" }}>
          <span>CNIC</span>
          <input
            type="text"
            value={cnic}
            onChange={(e) => setCnic(e.target.value)}
            placeholder="42101-1234567-1"
            style={{ padding: "8px" }}
          />
        </label>

        <label style={{ display: "grid", gap: "4px" }}>
          <span>Phone</span>
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="03001234567"
            style={{ padding: "8px" }}
          />
        </label>

        <label style={{ display: "grid", gap: "4px" }}>
          <span>Area</span>
          <select
            value={area}
            onChange={(e) => setArea(e.target.value)}
            style={{ padding: "8px" }}
          >
            {AREAS.map((areaOption) => (
              <option key={areaOption} value={areaOption}>
                {areaOption}
              </option>
            ))}
          </select>
        </label>

        <label style={{ display: "grid", gap: "4px" }}>
          <span>Family members</span>
          <input
            type="number"
            value={members}
            onChange={(e) => setMembers(e.target.value)}
            placeholder="1 to 20"
            style={{ padding: "8px" }}
          />
        </label>

        <label style={{ display: "grid", gap: "4px" }}>
          <span>Monthly family income (Rs)</span>
          <input
            type="number"
            value={income}
            onChange={(e) => setIncome(e.target.value)}
            placeholder="e.g. 20000"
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
          Register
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

      <h2>Registered families ({families.length})</h2>
      {families.length === 0 ? (
        <p>No families registered yet.</p>
      ) : (
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            marginTop: "8px",
          }}
        >
          <thead>
            <tr style={{ textAlign: "left", borderBottom: "2px solid #d7dce3" }}>
              <th style={{ padding: "8px" }}>Name</th>
              <th style={{ padding: "8px" }}>CNIC</th>
              <th style={{ padding: "8px" }}>Area</th>
              <th style={{ padding: "8px" }}>Members</th>
              <th style={{ padding: "8px" }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {families.map((family) => (
              <tr key={family.cnic} style={{ borderBottom: "1px solid #e6ebf1" }}>
                <td style={{ padding: "8px" }}>{family.name}</td>
                <td style={{ padding: "8px" }}>{maskCnic(family.cnic)}</td>
                <td style={{ padding: "8px" }}>{family.area}</td>
                <td style={{ padding: "8px" }}>{family.members}</td>
                <td style={{ padding: "8px" }}>{formatStatusLabel(family.status)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}
