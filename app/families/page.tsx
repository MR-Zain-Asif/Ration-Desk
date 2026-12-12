"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import Nav from "@/app/components/Nav";
import {
  AREAS,
  createRationDesk,
  maskCnic,
  type DeskData,
  type Family,
  type Status,
} from "@/lib/ration-desk";
import { getStoredFamilies } from "@/lib/storage";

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
  const [search, setSearch] = useState("");
  const [areaFilter, setAreaFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [role, setRole] = useState<"supervisor" | "volunteer">("volunteer");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [approvingCnic, setApprovingCnic] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const [deskRes, meRes] = await Promise.all([fetch("/api/desk"), fetch("/api/auth/me")]);
        if (meRes.ok) {
          const meJson = (await meRes.json()) as {
            ok: boolean;
            user?: { role: "supervisor" | "volunteer" };
          };
          if (meJson.ok && meJson.user) {
            setRole(meJson.user.role);
          }
        }

        const json = (await deskRes.json()) as { ok: boolean; data?: DeskData; error?: string };
        if (json.ok && json.data) {
          const desk = createRationDesk(json.data);
          setFamilies(getStoredFamilies(desk.getData()));
        } else if (json.error) {
          setMessage({ type: "error", text: json.error });
        }
      } catch {
        setMessage({ type: "error", text: "Could not load families from database." });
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
      const parsedMembers = members.trim() === "" ? Number.NaN : Number(members);
      const parsedIncome = income.trim() === "" ? Number.NaN : Number(income);

      const res = await fetch("/api/families", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          cnic,
          phone,
          area,
          members: parsedMembers,
          income: parsedIncome,
        }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        status?: Status;
        data?: DeskData;
        error?: string;
      };

      if (!json.ok || !json.status || !json.data) {
        setMessage({ type: "error", text: json.error ?? "Failed to register family." });
        return;
      }

      setFamilies(getStoredFamilies(json.data));
      setMessage({
        type: "success",
        text: `Family registered. Eligibility status: ${formatStatusLabel(json.status)}.`,
      });

      setName("");
      setCnic("");
      setPhone("");
      setMembers("");
      setIncome("");
    } catch {
      setMessage({ type: "error", text: "Network error while saving family." });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleApprove(targetCnic: string) {
    if (approvingCnic) return;
    setApprovingCnic(targetCnic);
    try {
      const res = await fetch("/api/families/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cnic: targetCnic }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        approvedBy?: string;
        data?: DeskData;
        error?: string;
      };

      if (!json.ok || !json.data) {
        setMessage({ type: "error", text: json.error ?? "Could not approve family." });
        return;
      }

      setFamilies(getStoredFamilies(json.data));
      setMessage({
        type: "success",
        text: `Family approved as eligible by ${json.approvedBy}.`,
      });
    } catch {
      setMessage({ type: "error", text: "Network error while approving family." });
    } finally {
      setApprovingCnic(null);
    }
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
          {submitting ? "Saving..." : "Register"}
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
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "10px",
          marginBottom: "12px",
        }}
      >
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or masked CNIC..."
          style={{ padding: "8px", minWidth: "220px" }}
        />
        <select
          value={areaFilter}
          onChange={(e) => setAreaFilter(e.target.value)}
          style={{ padding: "8px" }}
        >
          <option value="all">All areas</option>
          {AREAS.map((areaOption) => (
            <option key={areaOption} value={areaOption}>
              {areaOption}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{ padding: "8px" }}
        >
          <option value="all">All statuses</option>
          <option value="eligible">eligible</option>
          <option value="review">review</option>
          <option value="not_eligible">not eligible</option>
        </select>
      </div>

      {loading ? (
        <p>Loading families...</p>
      ) : families.length === 0 ? (
        <p>No families registered yet.</p>
      ) : (() => {
        const query = search.trim().toLowerCase();
        const filtered = families.filter((family) => {
          if (areaFilter !== "all" && family.area !== areaFilter) return false;
          if (statusFilter !== "all" && family.status !== statusFilter) return false;
          if (query) {
            const masked = maskCnic(family.cnic).toLowerCase();
            if (!family.name.toLowerCase().includes(query) && !masked.includes(query)) {
              return false;
            }
          }
          return true;
        });

        if (filtered.length === 0) {
          return <p>No matching families found.</p>;
        }

        return (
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
                <th style={{ padding: "8px" }}>Approval</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((family) => (
                <tr key={family.cnic} style={{ borderBottom: "1px solid #e6ebf1" }}>
                  <td style={{ padding: "8px" }}>{family.name}</td>
                  <td style={{ padding: "8px" }}>{maskCnic(family.cnic)}</td>
                  <td style={{ padding: "8px" }}>{family.area}</td>
                  <td style={{ padding: "8px" }}>{family.members}</td>
                  <td style={{ padding: "8px" }}>{formatStatusLabel(family.status)}</td>
                  <td style={{ padding: "8px" }}>
                    {family.approvedBy ? (
                      <span>
                        Approved by {family.approvedBy}{" "}
                        <Link href={`/distribution?cnic=${encodeURIComponent(family.cnic)}`}>
                          Give Ration →
                        </Link>
                      </span>
                    ) : family.status === "eligible" ? (
                      <Link href={`/distribution?cnic=${encodeURIComponent(family.cnic)}`}>
                        Give Ration →
                      </Link>
                    ) : family.status === "review" && role === "supervisor" ? (
                      <button
                        type="button"
                        disabled={approvingCnic === family.cnic}
                        onClick={() => handleApprove(family.cnic)}
                        style={{
                          padding: "6px 12px",
                          backgroundColor: "#1b5e20",
                          color: "#ffffff",
                          border: "none",
                          borderRadius: "4px",
                          cursor: "pointer",
                        }}
                      >
                        {approvingCnic === family.cnic ? "Approving..." : "Approve"}
                      </button>
                    ) : (
                      <span>—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        );
      })()}
    </main>
  );
}
