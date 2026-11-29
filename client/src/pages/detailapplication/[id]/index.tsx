import axios from "axios";
import { Building2, Calendar, FileText, User, ArrowLeft, CheckCircle, XCircle, Clock } from "lucide-react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import SidebarLayout from "@/component/SidebarLayout";
import StatusBadge from "@/component/StatusBadge";

const STEPS = ["Applied", "Under Review", "Interview", "Decision"];

function getStepIndex(status: string) {
  const s = (status || "").toLowerCase();
  if (s === "approved" || s === "offered") return 3;
  if (s === "interview") return 2;
  if (s === "shortlisted") return 1;
  if (s === "rejected") return -1;
  return 0;
}

export default function ApplicationDetailPage() {
  const router = useRouter();
  const { id } = router.query;

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    const fetchData = async () => {
      try {
        const token = typeof window !== "undefined" ? localStorage.getItem("adminToken") : null;
        const headers = token ? { "x-admin-token": token } : {};
        const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/application/${id}`, { headers });
        setData(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  if (loading) {
    return (
      <SidebarLayout>
        <div className="portal-content-pad">
          <div className="skeleton" style={{ height: 90, borderRadius: "var(--radius-lg)", marginBottom: 20 }} />
          <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) 300px", gap: 24 }} className="app-detail-grid">
            <div className="skeleton" style={{ height: 260, borderRadius: "var(--radius-lg)" }} />
            <div className="skeleton" style={{ height: 220, borderRadius: "var(--radius-lg)" }} />
          </div>
        </div>
        <style>{`@media (max-width: 768px) { .app-detail-grid { grid-template-columns: minmax(0, 1fr) !important; } }`}</style>
      </SidebarLayout>
    );
  }

  if (!data) {
    return (
      <SidebarLayout>
        <div className="portal-content-pad">
          <div className="card" style={{ padding: "36px", textAlign: "center", maxWidth: 460 }}>
            <h1 style={{ fontSize: "var(--text-lg)", fontWeight: 700, marginBottom: 8 }}>Application not found</h1>
            <p style={{ fontSize: "var(--text-sm)", color: "var(--color-neutral-600)", marginBottom: 20 }}>
              This application does not exist or you do not have permission to view it.
            </p>
            <Link href="/userapplication" className="btn btn-primary">Back to applications</Link>
          </div>
        </div>
      </SidebarLayout>
    );
  }

  const status = data.status || "pending";
  const stepIndex = getStepIndex(status);
  const isRejected = status.toLowerCase() === "rejected";
  const appliedDate = new Date(data.createdAt || data.createAt);

  return (
    <>
      <Head>
        <title>Application: {data.company} | InternArea</title>
      </Head>
      <SidebarLayout>
        <div className="portal-content-pad">
          <div style={{ marginBottom: 24 }}>
            <Link
              href="/userapplication"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                fontSize: "var(--text-sm)",
                color: "var(--color-neutral-600)",
                fontWeight: 600,
                marginBottom: 14,
              }}
            >
              <ArrowLeft size={14} /> Back to Applications
            </Link>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
              <h1 className="heading-page" style={{ fontSize: "clamp(1.5rem, 2.5vw, 1.875rem)", margin: 0 }}>
                Application Detail
              </h1>
              <StatusBadge status={status} />
            </div>
          </div>

          <div
            style={{
              padding: "16px 20px",
              marginBottom: 24,
              borderRadius: "var(--radius-md)",
              border: `1px solid ${isRejected ? "var(--color-error-200)" : status.toLowerCase() === "approved" ? "var(--color-success-200)" : "var(--color-brand-200)"}`,
              background: isRejected ? "var(--color-error-50)" : status.toLowerCase() === "approved" ? "var(--color-success-50)" : "var(--color-brand-50)",
              display: "flex",
              alignItems: "center",
              gap: 12,
            }}
          >
            {isRejected ? (
              <XCircle size={20} color="var(--color-error-600)" />
            ) : status.toLowerCase() === "approved" ? (
              <CheckCircle size={20} color="var(--color-success-600)" />
            ) : (
              <Clock size={20} color="var(--color-brand-700)" />
            )}
            <div>
              <div style={{ fontSize: "var(--text-sm)", fontWeight: 700, color: isRejected ? "var(--color-error-700)" : status.toLowerCase() === "approved" ? "var(--color-success-800)" : "var(--color-brand-950)" }}>
                {isRejected
                  ? "Your application was not selected this time"
                  : status.toLowerCase() === "approved"
                    ? "Your application was approved"
                    : "Your application is currently under review"}
              </div>
              <div style={{ fontSize: "var(--text-xs)", color: "var(--color-neutral-600)", marginTop: 2 }}>
                Applied on {appliedDate.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
              </div>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) 300px", gap: 24, alignItems: "start" }} className="app-detail-grid">
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              {!isRejected && (
                <div className="card" style={{ padding: "24px" }}>
                  <h2 style={{ fontSize: "var(--text-md)", fontWeight: 700, color: "var(--color-neutral-950)", marginBottom: 22 }}>
                    Application Progress
                  </h2>
                  <div style={{ display: "flex", alignItems: "flex-start", position: "relative" }}>
                    {STEPS.map((step, i) => {
                      const done = i <= stepIndex;
                      const current = i === stepIndex;
                      return (
                        <div key={step} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", position: "relative" }}>
                          {i < STEPS.length - 1 && (
                            <div
                              style={{
                                position: "absolute",
                                top: 16,
                                left: "50%",
                                width: "100%",
                                height: 2,
                                background: i < stepIndex ? "var(--color-brand-700)" : "var(--color-neutral-200)",
                                zIndex: 0,
                              }}
                            />
                          )}
                          <div
                            style={{
                              width: 32,
                              height: 32,
                              borderRadius: "50%",
                              background: done ? "var(--color-brand-700)" : "var(--color-neutral-100)",
                              border: done ? "none" : "2px solid var(--color-neutral-300)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              color: done ? "var(--color-on-primary)" : "var(--color-neutral-500)",
                              fontWeight: 700,
                              fontSize: 13,
                              position: "relative",
                              zIndex: 1,
                              boxShadow: current ? "var(--shadow-focus)" : "none",
                            }}
                          >
                            {done ? <CheckCircle size={16} /> : i + 1}
                          </div>
                          <div style={{ marginTop: 8, fontSize: "var(--text-xs)", fontWeight: done ? 700 : 500, color: done ? "var(--color-brand-900)" : "var(--color-neutral-500)", textAlign: "center" }}>
                            {step}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {data.coverLetter && (
                <div className="card" style={{ padding: "24px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                    <FileText size={17} color="var(--color-brand-700)" />
                    <h2 style={{ fontSize: "var(--text-md)", fontWeight: 700, color: "var(--color-neutral-950)", margin: 0 }}>
                      Your Cover Letter
                    </h2>
                  </div>
                  <p style={{ fontSize: "var(--text-sm)", color: "var(--color-neutral-700)", lineHeight: 1.75, whiteSpace: "pre-line", margin: 0 }}>
                    {data.coverLetter}
                  </p>
                </div>
              )}

              {data.availability && (
                <div className="card" style={{ padding: "24px" }}>
                  <h2 style={{ fontSize: "var(--text-md)", fontWeight: 700, color: "var(--color-neutral-950)", marginBottom: 8 }}>
                    Availability
                  </h2>
                  <p style={{ fontSize: "var(--text-sm)", color: "var(--color-neutral-700)", margin: 0 }}>
                    {data.availability}
                  </p>
                </div>
              )}
            </div>

            <aside>
              <div className="card" style={{ padding: "20px", marginBottom: 16 }}>
                <h3 style={{ fontSize: "var(--text-sm)", fontWeight: 700, color: "var(--color-neutral-700)", marginBottom: 16 }}>
                  Details
                </h3>
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                    <div style={{ width: 34, height: 34, borderRadius: "var(--radius-sm)", background: "var(--color-brand-50)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <Building2 size={15} color="var(--color-brand-700)" />
                    </div>
                    <div>
                      <div style={{ fontSize: "var(--text-xs)", color: "var(--color-neutral-500)", fontWeight: 600, marginBottom: 2 }}>Company</div>
                      <div style={{ fontSize: "var(--text-sm)", fontWeight: 700, color: "var(--color-neutral-950)" }}>{data.company}</div>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                    <div style={{ width: 34, height: 34, borderRadius: "var(--radius-sm)", background: "var(--color-neutral-100)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <User size={15} color="var(--color-neutral-600)" />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: "var(--text-xs)", color: "var(--color-neutral-500)", fontWeight: 600, marginBottom: 2 }}>Applicant</div>
                      <div style={{ fontSize: "var(--text-sm)", fontWeight: 700, color: "var(--color-neutral-950)" }}>{data.user?.name}</div>
                      <div style={{ fontSize: "var(--text-xs)", color: "var(--color-neutral-500)", wordBreak: "break-all" }}>{data.user?.email}</div>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                    <div style={{ width: 34, height: 34, borderRadius: "var(--radius-sm)", background: "var(--color-neutral-100)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <Calendar size={15} color="var(--color-neutral-600)" />
                    </div>
                    <div>
                      <div style={{ fontSize: "var(--text-xs)", color: "var(--color-neutral-500)", fontWeight: 600, marginBottom: 2 }}>Applied On</div>
                      <div style={{ fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--color-neutral-900)" }}>
                        {appliedDate.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {data?.user?.photo && (
                <div className="card" style={{ padding: "18px", textAlign: "center" }}>
                  <img
                    src={data.user.photo}
                    alt={data.user.name}
                    style={{ width: 76, height: 76, borderRadius: "var(--radius-full)", border: "3px solid var(--border-default)", margin: "0 auto 8px", display: "block", objectFit: "cover" }}
                  />
                  <div style={{ fontSize: "var(--text-sm)", fontWeight: 700, color: "var(--color-neutral-950)" }}>
                    {data.user.name}
                  </div>
                </div>
              )}
            </aside>
          </div>
        </div>
      </SidebarLayout>
      <style>{`
        @media (max-width: 768px) {
          .app-detail-grid { grid-template-columns: minmax(0, 1fr) !important; }
        }
      `}</style>
    </>
  );
}
