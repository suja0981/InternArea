import React, { useEffect, useState } from "react";
import {
  Briefcase,
  FileText,
  Send,
  Users,
  BarChart,
  Settings,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";
import axios from "axios";
import AdminLayout from "@/component/AdminLayout";
import Head from "next/head";

export default function AdminDashboard() {
  const [stats, setStats] = useState([
    { label: "Total Applications", value: "…", icon: <FileText size={20} />, color: "var(--color-brand-900)", bg: "var(--color-brand-50)" },
    { label: "Active Jobs",        value: "…", icon: <Briefcase size={20} />, color: "var(--color-success-700)", bg: "var(--color-success-50)" },
    { label: "Active Internships", value: "…", icon: <Send size={20} />,      color: "var(--color-accent-600)", bg: "var(--color-accent-50)" },
    { label: "Registered Users",   value: "…", icon: <Users size={20} />,     color: "var(--color-neutral-900)", bg: "var(--color-neutral-100)" },
  ]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = typeof window !== "undefined" ? localStorage.getItem("adminToken") : null;
        if (!token) return;
        const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/stats`, {
          headers: { "x-admin-token": token },
        });
        const s = res.data || {};
        setStats([
          { label: "Total Applications", value: String(s.totalApplications ?? 0), icon: <FileText size={20} />, color: "var(--color-brand-900)", bg: "var(--color-brand-50)" },
          { label: "Active Jobs",        value: String(s.totalJobs ?? 0),        icon: <Briefcase size={20} />, color: "var(--color-success-700)", bg: "var(--color-success-50)" },
          { label: "Active Internships", value: String(s.totalInternships ?? 0), icon: <Send size={20} />, color: "var(--color-accent-600)", bg: "var(--color-accent-50)" },
          { label: "Registered Users",   value: String(s.totalUsers ?? 0),       icon: <Users size={20} />, color: "var(--color-neutral-900)", bg: "var(--color-neutral-100)" },
        ]);
      } catch (e) {
        console.error("Failed to fetch stats", e);
      }
    };
    fetchStats();
  }, []);

  const quickActions = [
    {
      title: "Review Applications",
      description: "Approve, reject, or inspect pending candidate submissions.",
      icon: <FileText size={20} />,
      link: "/applications",
      badge: "Priority",
    },
    {
      title: "Post New Job",
      description: "Create and publish full-time, hybrid, or remote job vacancies.",
      icon: <Briefcase size={20} />,
      link: "/postjob",
      badge: "Publish",
    },
    {
      title: "Post Internship",
      description: "Open internship opportunities for students & fresh graduates.",
      icon: <Send size={20} />,
      link: "/postinternship",
      badge: "Publish",
    },
    {
      title: "Manage Platform Users",
      description: "Review registered accounts, subscription tiers, and activity.",
      icon: <Users size={20} />,
      link: "/users",
      badge: "Directory",
    },
    {
      title: "Analytics & Insights",
      description: "Inspect application funnel conversion and opportunity ratios.",
      icon: <BarChart size={20} />,
      link: "/analytics",
      badge: "Metrics",
    },
    {
      title: "System Settings",
      description: "Configure platform identity, subscription limits, and alerts.",
      icon: <Settings size={20} />,
      link: "/settings",
      badge: "Config",
    },
  ];

  return (
    <>
      <Head>
        <title>Admin Dashboard | InternArea</title>
      </Head>

      <AdminLayout
        title="Admin Control Center"
        subtitle="Manage jobs, internships, candidate applications, and platform operations."
      >
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 16, marginBottom: 28 }} className="admin-stats-grid">
          {stats.map((stat, index) => (
            <div key={index} className="card" style={{ padding: "20px", display: "flex", alignItems: "center", gap: 14 }}>
              <div style={{ width: 46, height: 46, borderRadius: "var(--radius-md)", background: stat.bg, color: stat.color, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                {stat.icon}
              </div>
              <div>
                <div className="tabular-nums" style={{ fontSize: "var(--text-2xl)", fontWeight: 800, color: "var(--color-neutral-950)", lineHeight: 1.1 }}>
                  {stat.value}
                </div>
                <div style={{ fontSize: "var(--text-xs)", color: "var(--color-neutral-500)", fontWeight: 600, marginTop: 4 }}>
                  {stat.label}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ marginBottom: 14 }}>
          <h2 style={{ fontSize: "var(--text-lg)", fontWeight: 700, color: "var(--color-neutral-950)", margin: 0 }}>
            Management Hub
          </h2>
          <p style={{ fontSize: "var(--text-xs)", color: "var(--color-neutral-500)", margin: "4px 0 0" }}>
            Select an operational module to perform administrator tasks.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 16 }} className="admin-actions-grid">
          {quickActions.map((item, index) => (
            <Link key={index} href={item.link} style={{ textDecoration: "none" }}>
              <div
                className="card"
                style={{
                  padding: "22px",
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                    <div style={{ width: 42, height: 42, borderRadius: "var(--radius-md)", background: "var(--color-brand-50)", border: "1px solid var(--color-brand-200)", color: "var(--color-brand-700)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      {item.icon}
                    </div>
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: "11px", fontWeight: 700, padding: "3px 8px", borderRadius: "var(--radius-full)", background: "var(--color-neutral-100)", color: "var(--color-neutral-700)" }}>
                      {item.badge}
                    </span>
                  </div>
                  <h3 style={{ fontSize: "var(--text-md)", fontWeight: 700, color: "var(--color-neutral-950)", marginBottom: 6 }}>
                    {item.title}
                  </h3>
                  <p style={{ fontSize: "var(--text-xs)", color: "var(--color-neutral-600)", lineHeight: 1.6, margin: 0 }}>
                    {item.description}
                  </p>
                </div>

                <div style={{ marginTop: 18, display: "flex", alignItems: "center", gap: 6, fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--color-brand-900)" }}>
                  Open Module <ArrowRight size={14} />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </AdminLayout>

      <style>{`
        @media (max-width: 1024px) {
          .admin-stats-grid { grid-template-columns: repeat(2, 1fr) !important; }
          .admin-actions-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 640px) {
          .admin-stats-grid { grid-template-columns: 1fr !important; }
          .admin-actions-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </>
  );
}
