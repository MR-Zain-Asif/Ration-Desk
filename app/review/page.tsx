"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Nav from "@/app/components/Nav";
import { getReviewFamilies } from "@/lib/distribution-helpers";
import { maskCnic, type DeskData, type Family } from "@/lib/ration-desk";

type ReviewFamily = Family & { incomePerPerson: number };

export default function ReviewQueuePage() {
  const router = useRouter();
  const [queue, setQueue] = useState<ReviewFamily[]>([]);
  const [role, setRole] = useState<"supervisor" | "volunteer">("volunteer");
  const [loading, setLoading] = useState(true);
  const [busyCnic, setBusyCnic] = useState<string | null>(null);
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
          setQueue(getReviewFamilies(json.data));
        } else if (json.error) {
          setMessage({ type: "error", text: json.error });
        }
      } catch {
        setMessage({ type: "error", text: "Could not load review queue." });
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function handleApprove(targetCnic: string, goToDistribution: boolean) {
    if (busyCnic) return;
    setBusyCnic(targetCnic);
    setMessage(null);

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

      setQueue(getReviewFamilies(json.data));
      if (goToDistribution) {
        try {
          window.sessionStorage.setItem("ration-desk-selected-cnic", targetCnic);
        } catch {
          // Ignore storage errors
        }
        router.push("/distribution");
        return;
      }

      setMessage({
        type: "success",
        text: `Approved ${maskCnic(targetCnic)} by ${json.approvedBy}. Family is now eligible for distribution.`,
      });
    } catch {
      setMessage({ type: "error", text: "Network error while approving family." });
    } finally {
      setBusyCnic(null);
    }
  }

  return (
    <>
      <Nav />
      <main className="page-shell">
        <div className="page-header">
          <h1 className="page-title">Supervisor Review Queue</h1>
          <p className="page-subtitle">
            Families earning between Rs 8,001 and Rs 12,000 per person need supervisor approval
            before receiving monthly ration.
          </p>
        </div>

        {role !== "supervisor" && !loading && (
          <div role="note" className="alert alert-warn">
            You are signed in as a <strong>volunteer</strong>. Only a supervisor can approve
            review families.
          </div>
        )}

        {message && (
          <div
            role="status"
            className={`alert ${message.type === "success" ? "alert-success" : "alert-error"}`}
          >
            {message.text}
          </div>
        )}

        {loading ? (
          <p className="page-subtitle">Loading review queue...</p>
        ) : queue.length === 0 ? (
          <div className="card">
            <p style={{ margin: 0 }}>
              No families currently pending review.{" "}
              <Link href="/families">View all families →</Link>
            </p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>CNIC</th>
                  <th>Area</th>
                  <th>Members</th>
                  <th>Monthly income</th>
                  <th>Income / person</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {queue.map((family) => (
                  <tr key={family.cnic}>
                    <td><strong>{family.name}</strong></td>
                    <td>{maskCnic(family.cnic)}</td>
                    <td>{family.area}</td>
                    <td>{family.members}</td>
                    <td>Rs {family.income.toLocaleString()}</td>
                    <td>Rs {family.incomePerPerson.toLocaleString()}</td>
                    <td>
                      {role === "supervisor" ? (
                        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                          <button
                            type="button"
                            disabled={busyCnic === family.cnic}
                            onClick={() => handleApprove(family.cnic, false)}
                            className="btn btn-success btn-sm"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            disabled={busyCnic === family.cnic}
                            onClick={() => handleApprove(family.cnic, true)}
                            className="btn btn-primary btn-sm"
                          >
                            Approve &amp; Give Ration
                          </button>
                        </div>
                      ) : (
                        <span className="badge badge-warn">Supervisor required</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </>
  );
}
