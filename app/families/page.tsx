"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import Nav from "@/app/components/Nav";
import { getFamilyMonthSlipMap } from "@/lib/distribution-helpers";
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

function getCurrentMonthIso(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function getStatusBadgeClass(status: Status): string {
  if (status === "eligible") return "badge badge-ok";
  if (status === "review") return "badge badge-warn";
  return "badge badge-danger";
}

export default function FamiliesPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [cnic, setCnic] = useState("");
  const [phone, setPhone] = useState("");
  const [area, setArea] = useState<string>(AREAS[0]);
  const [members, setMembers] = useState("");
  const [income, setIncome] = useState("");
  const [families, setFamilies] = useState<Family[]>([]);
  const [monthSlipMap, setMonthSlipMap] = useState<Record<string, string>>({});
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
          setMonthSlipMap(getFamilyMonthSlipMap(json.data, getCurrentMonthIso()));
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
      setMonthSlipMap(getFamilyMonthSlipMap(json.data, getCurrentMonthIso()));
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
      setMonthSlipMap(getFamilyMonthSlipMap(json.data, getCurrentMonthIso()));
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

  function goToDistribution(targetCnic: string) {
    try {
      window.sessionStorage.setItem("ration-desk-selected-cnic", targetCnic);
    } catch {
      // Ignore storage errors
    }
    router.push("/distribution");
  }

  return (
    <>
      <Nav />
      <main className="page-shell">
        <div className="page-header">
          <h1 className="page-title">Families</h1>
          <p className="page-subtitle">
            Register a family and check its monthly ration eligibility.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="form-card">
          <div className="form-grid-2">
            <label className="field">
              <span>Head of family name</span>
              <input
                className="input"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Rashid Ali"
              />
            </label>

            <label className="field">
              <span>Area</span>
              <select className="select" value={area} onChange={(e) => setArea(e.target.value)}>
                {AREAS.map((areaOption) => (
                  <option key={areaOption} value={areaOption}>
                    {areaOption}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="form-grid-2">
            <label className="field">
              <span>CNIC</span>
              <input
                className="input"
                type="text"
                value={cnic}
                onChange={(e) => setCnic(e.target.value)}
                placeholder="42101-1234567-1"
              />
            </label>

            <label className="field">
              <span>Phone</span>
              <input
                className="input"
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="03001234567"
              />
            </label>
          </div>

          <div className="form-grid-2">
            <label className="field">
              <span>Family members</span>
              <input
                className="input"
                type="number"
                value={members}
                onChange={(e) => setMembers(e.target.value)}
                placeholder="1 to 20"
              />
            </label>

            <label className="field">
              <span>Monthly family income (Rs)</span>
              <input
                className="input"
                type="number"
                value={income}
                onChange={(e) => setIncome(e.target.value)}
                placeholder="e.g. 20000"
              />
            </label>
          </div>

          <button type="submit" disabled={submitting} className="btn btn-primary">
            {submitting ? "Saving..." : "Register"}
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

        <h2 className="section-title">Registered families ({families.length})</h2>
        <div className="filter-bar">
          <input
            className="input"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or masked CNIC..."
          />
          <select
            className="select"
            value={areaFilter}
            onChange={(e) => setAreaFilter(e.target.value)}
          >
            <option value="all">All areas</option>
            {AREAS.map((areaOption) => (
              <option key={areaOption} value={areaOption}>
                {areaOption}
              </option>
            ))}
          </select>
          <select
            className="select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All statuses</option>
            <option value="eligible">eligible</option>
            <option value="review">review</option>
            <option value="not_eligible">not eligible</option>
          </select>
        </div>

        {loading ? (
          <p className="page-subtitle">Loading families...</p>
        ) : families.length === 0 ? (
          <p className="page-subtitle">No families registered yet.</p>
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
            return <p className="page-subtitle">No matching families found.</p>;
          }

          return (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>CNIC</th>
                    <th>Area</th>
                    <th>Members</th>
                    <th>Status</th>
                    <th>This month</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((family) => {
                    const monthSlip = monthSlipMap[family.cnic];
                    return (
                      <tr key={family.cnic}>
                        <td><strong>{family.name}</strong></td>
                        <td>{maskCnic(family.cnic)}</td>
                        <td>{family.area}</td>
                        <td>{family.members}</td>
                        <td>
                          <span className={getStatusBadgeClass(family.status)}>
                            {formatStatusLabel(family.status)}
                          </span>
                        </td>
                        <td>
                          {monthSlip ? (
                            <span className="badge badge-info">{monthSlip}</span>
                          ) : (
                            <span style={{ color: "var(--muted)", fontSize: "13px" }}>
                              Not served
                            </span>
                          )}
                        </td>
                        <td>
                          {family.approvedBy ? (
                            <span>
                              Approved by {family.approvedBy}{" "}
                              {!monthSlip && (
                                <button
                                  type="button"
                                  onClick={() => goToDistribution(family.cnic)}
                                  className="btn btn-outline btn-sm"
                                >
                                  Give Ration →
                                </button>
                              )}
                            </span>
                          ) : family.status === "eligible" ? (
                            monthSlip ? (
                              <span style={{ color: "var(--success)", fontSize: "13px" }}>
                                Done
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => goToDistribution(family.cnic)}
                                className="btn btn-outline btn-sm"
                              >
                                Give Ration →
                              </button>
                            )
                          ) : family.status === "review" && role === "supervisor" ? (
                            <button
                              type="button"
                              disabled={approvingCnic === family.cnic}
                              onClick={() => handleApprove(family.cnic)}
                              className="btn btn-success btn-sm"
                            >
                              {approvingCnic === family.cnic ? "Approving..." : "Approve"}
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
          );
        })()}
      </main>
    </>
  );
}
