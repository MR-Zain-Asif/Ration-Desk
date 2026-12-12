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
        router.push(`/distribution?cnic=${encodeURIComponent(targetCnic)}`);
        return;
      }

      setMessage({
        type: "success",
        text: `Approved by ${json.approvedBy}. Family is now eligible for distribution.`,
      });
    } catch {
      setMessage({ type: "error", text: "Network error while approving family." });
    } finally {
      setBusyCnic(null);
    }
  }

  return (
    <main>
      <Nav />
      <h1>Supervisor Review Queue</h1>
      <p>
        Families earning between Rs 8,001 and Rs 12,000 per person need supervisor approval
        before receiving monthly ration.
      </p>

      {role !== "supervisor" && !loading && (
        <div
          role="note"
          style={{
            padding: "12px",
            marginBottom: "16px",
            borderRadius: "6px",
            backgroundColor: "#fff4e5",
            color: "#663c00",
            border: "1px solid #ffd599",
          }}
        >
          You are signed in as a <strong>volunteer</strong>. Only a supervisor can approve review
          families.
        </div>
      )}

      {message && (
        <div
          role="status"
          style={{
            padding: "12px",
            marginBottom: "16px",
            borderRadius: "6px",
            backgroundColor: message.type === "success" ? "#e8f5e9" : "#fdecea",
            color: message.type === "success" ? "#1b5e20" : "#8a1c1c",
            border: `1px solid ${message.type === "success" ? "#a5d6a7" : "#f5c2c7"}`,
          }}
        >
          {message.text}
        </div>
      )}

      {loading ? (
        <p>Loading review queue...</p>
      ) : queue.length === 0 ? (
        <p>
          No families currently pending review. <Link href="/families">View all families</Link>
        </p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ textAlign: "left", borderBottom: "2px solid #d7dce3" }}>
              <th style={{ padding: "8px" }}>Name</th>
              <th style={{ padding: "8px" }}>CNIC</th>
              <th style={{ padding: "8px" }}>Area</th>
              <th style={{ padding: "8px" }}>Members</th>
              <th style={{ padding: "8px" }}>Monthly income</th>
              <th style={{ padding: "8px" }}>Income / person</th>
              <th style={{ padding: "8px" }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {queue.map((family) => (
              <tr key={family.cnic} style={{ borderBottom: "1px solid #e6ebf1" }}>
                <td style={{ padding: "8px" }}>{family.name}</td>
                <td style={{ padding: "8px" }}>{maskCnic(family.cnic)}</td>
                <td style={{ padding: "8px" }}>{family.area}</td>
                <td style={{ padding: "8px" }}>{family.members}</td>
                <td style={{ padding: "8px" }}>Rs {family.income.toLocaleString()}</td>
                <td style={{ padding: "8px" }}>Rs {family.incomePerPerson.toLocaleString()}</td>
                <td style={{ padding: "8px" }}>
                  {role === "supervisor" ? (
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                      <button
                        type="button"
                        disabled={busyCnic === family.cnic}
                        onClick={() => handleApprove(family.cnic, false)}
                        style={{
                          padding: "6px 10px",
                          backgroundColor: "#1b5e20",
                          color: "#ffffff",
                          border: "none",
                          borderRadius: "4px",
                          cursor: "pointer",
                        }}
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        disabled={busyCnic === family.cnic}
                        onClick={() => handleApprove(family.cnic, true)}
                        style={{
                          padding: "6px 10px",
                          backgroundColor: "#124e78",
                          color: "#ffffff",
                          border: "none",
                          borderRadius: "4px",
                          cursor: "pointer",
                        }}
                      >
                        Approve &amp; Give Ration
                      </button>
                    </div>
                  ) : (
                    <span>Supervisor required</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}
