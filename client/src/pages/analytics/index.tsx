import React, { useEffect, useState } from "react";
import axios from "axios";
import { BarChart2, Users, FileText, TrendingUp, Award } from "lucide-react";
import AdminLayout from "@/component/AdminLayout";
import Head from "next/head";

export default function AdminAnalytics() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalApplications: 0,
    approvedApplications: 0,
    pendingApplications: 0,
    rejectedApplications: 0,
    totalJobs: 0,
    totalInternships: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const token = typeof window !== "undefined" ? localStorage.getItem("adminToken") : null;
        if (!token) return;
        const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/stats`, {
          headers: { "x-admin-token": token },
        });
        const s = res.data || {};
        setStats({
          totalUsers: s.totalUsers ?? 0,
          totalApplications: s.totalApplications ?? 0,
          approvedApplications: s.approvedApplications ?? 0,
          pendingApplications: s.pendingApplications ?? 0,
          rejectedApplications: s.rejectedApplications ?? 0,
          totalJobs: s.totalJobs ?? 0,
          totalInternships: s.totalInternships ?? 0,
        });
      } catch (error) {
        console.error("Error fetching analytics", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  const approvalRate =
    stats.totalApplications > 0
      ? Math.round((stats.approvedApplications / stats.totalApplications) * 100)
      : 0;
  const pendingRate =
    stats.totalApplications > 0
      ? Math.round((stats.pendingApplications / stats.totalApplications) * 100)
      : 0;
  const rejectedRate =
    stats.totalApplications > 0
      ? Math.round((stats.rejectedApplications / stats.totalApplications) * 100)
      : 0;

  return (
    <>
      <Head>
        <title>Analytics Dashboard | Admin</title>
      </Head>

      <AdminLayout
        title="Platform Analytics"
        subtitle="Real-time performance metrics, conversion ratios, and listing breakdown."
      >
        {loading ? (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 16 }} className="analytics-metrics-grid">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="skeleton" style={{ height: 130, borderRadius: "var(--radius-lg)" }} />
            ))}
          </div>
        ) : (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 16, marginBottom: 24 }} className="analytics-metrics-grid">
              <div className="card" style={{ padding: "22px" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                  <span style={{ fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--color-neutral-600)" }}>Total users</span>
                  <div style={{ width: 36, height: 36, borderRadius: "var(--radius-sm)", background: "var(--color-brand-50)", color: "var(--color-brand-700)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Users size={18} />
                  </div>
                </div>
                <div className="tabular-nums" style={{ fontSize: "var(--text-3xl)", fontWeight: 800, color: "var(--color-neutral-950)" }}>
                  {stats.totalUsers}
                </div>
                <div style={{ fontSize: "var(--text-xs)", color: "var(--color-success-700)", marginTop: 6, display: "flex", alignItems: "center", gap: 4, fontWeight: 600 }}>
                  <TrendingUp size={12} /> Registered accounts
                </div>
              </div>

              <div className="card" style={{ padding: "22px" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                  <span style={{ fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--color-neutral-600)" }}>Total applications</span>
                  <div style={{ width: 36, height: 36, borderRadius: "var(--radius-sm)", background: "var(--color-brand-50)", color: "var(--color-brand-700)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <FileText size={18} />
                  </div>
                </div>
                <div className="tabular-nums" style={{ fontSize: "var(--text-3xl)", fontWeight: 800, color: "var(--color-neutral-950)" }}>
                  {stats.totalApplications}
                </div>
                <div className="tabular-nums" style={{ fontSize: "var(--text-xs)", color: "var(--color-neutral-500)", marginTop: 6 }}>
                  {stats.pendingApplications} awaiting review
                </div>
              </div>

              <div className="card" style={{ padding: "22px" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                  <span style={{ fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--color-neutral-600)" }}>Approval rate</span>
                  <div style={{ width: 36, height: 36, borderRadius: "var(--radius-sm)", background: "var(--color-success-50)", color: "var(--color-success-700)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Award size={18} />
                  </div>
                </div>
                <div className="tabular-nums" style={{ fontSize: "var(--text-3xl)", fontWeight: 800, color: "var(--color-success-700)" }}>
                  {approvalRate}%
                </div>
                <div className="tabular-nums" style={{ fontSize: "var(--text-xs)", color: "var(--color-neutral-500)", marginTop: 6 }}>
                  {stats.approvedApplications} approved submissions
                </div>
              </div>

              <div className="card" style={{ padding: "22px" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                  <span style={{ fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--color-neutral-600)" }}>Total listings</span>
                  <div style={{ width: 36, height: 36, borderRadius: "var(--radius-sm)", background: "var(--color-accent-50)", color: "var(--color-accent-600)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <BarChart2 size={18} />
                  </div>
                </div>
                <div className="tabular-nums" style={{ fontSize: "var(--text-3xl)", fontWeight: 800, color: "var(--color-neutral-950)" }}>
                  {stats.totalJobs + stats.totalInternships}
                </div>
                <div className="tabular-nums" style={{ fontSize: "var(--text-xs)", color: "var(--color-neutral-500)", marginTop: 6 }}>
                  {stats.totalJobs} jobs, {stats.totalInternships} internships
                </div>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)", gap: 20 }} className="analytics-breakdown-grid">
              {/* Funnel */}
              <div className="card" style={{ padding: "26px" }}>
                <h2 style={{ fontSize: "var(--text-md)", fontWeight: 700, color: "var(--color-neutral-950)", marginBottom: 18 }}>
                  Application Funnel
                </h2>

                <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "var(--text-xs)", fontWeight: 700, marginBottom: 6 }}>
                      <span style={{ color: "var(--color-neutral-700)" }}>Pending Evaluation</span>
                      <span className="tabular-nums" style={{ color: "var(--color-warning-700)" }}>
                        {stats.pendingApplications} ({pendingRate}%)
                      </span>
                    </div>
                    <div style={{ height: 10, background: "var(--color-neutral-100)", borderRadius: "var(--radius-full)", overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${pendingRate}%`, background: "var(--color-warning-500)", borderRadius: "var(--radius-full)" }} />
                    </div>
                  </div>

                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "var(--text-xs)", fontWeight: 700, marginBottom: 6 }}>
                      <span style={{ color: "var(--color-neutral-700)" }}>Approved &amp; Shortlisted</span>
                      <span className="tabular-nums" style={{ color: "var(--color-success-700)" }}>
                        {stats.approvedApplications} ({approvalRate}%)
                      </span>
                    </div>
                    <div style={{ height: 10, background: "var(--color-neutral-100)", borderRadius: "var(--radius-full)", overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${approvalRate}%`, background: "var(--color-success-600)", borderRadius: "var(--radius-full)" }} />
                    </div>
                  </div>

                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "var(--text-xs)", fontWeight: 700, marginBottom: 6 }}>
                      <span style={{ color: "var(--color-neutral-700)" }}>Rejected</span>
                      <span className="tabular-nums" style={{ color: "var(--color-error-600)" }}>
                        {stats.rejectedApplications} ({rejectedRate}%)
                      </span>
                    </div>
                    <div style={{ height: 10, background: "var(--color-neutral-100)", borderRadius: "var(--radius-full)", overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${rejectedRate}%`, background: "var(--color-error-500)", borderRadius: "var(--radius-full)" }} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Opportunity Portfolio */}
              <div className="card" style={{ padding: "26px" }}>
                <h2 style={{ fontSize: "var(--text-md)", fontWeight: 700, color: "var(--color-neutral-950)", marginBottom: 18 }}>
                  Opportunity Portfolio
                </h2>

                <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)", gap: 14 }}>
                  <div style={{ background: "var(--color-brand-50)", padding: "22px", borderRadius: "var(--radius-md)", border: "1px solid var(--color-brand-200)", textAlign: "center" }}>
                    <div className="tabular-nums" style={{ fontSize: "var(--text-3xl)", fontWeight: 800, color: "var(--color-brand-900)", marginBottom: 4 }}>
                      {stats.totalJobs}
                    </div>
                    <div style={{ fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--color-brand-950)" }}>
                      Full-Time Jobs
                    </div>
                  </div>

                  <div style={{ background: "var(--color-accent-50)", padding: "22px", borderRadius: "var(--radius-md)", border: "1px solid var(--color-accent-200)", textAlign: "center" }}>
                    <div className="tabular-nums" style={{ fontSize: "var(--text-3xl)", fontWeight: 800, color: "var(--color-accent-600)", marginBottom: 4 }}>
                      {stats.totalInternships}
                    </div>
                    <div style={{ fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--color-accent-700)" }}>
                      Internship Roles
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </AdminLayout>

      <style>{`
        @media (max-width: 1024px) {
          .analytics-metrics-grid { grid-template-columns: repeat(2, 1fr) !important; }
          .analytics-breakdown-grid { grid-template-columns: 1fr !important; }
        }
        @media (max-width: 640px) {
          .analytics-metrics-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </>
  );
}
