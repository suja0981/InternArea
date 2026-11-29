import { selectuser } from "@/Feature/Userslice";
import {
  Mail,
  User,
  FileText,
  Briefcase,
  Shield,
  Monitor,
  Smartphone,
  Copy,
  Check,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";
import Head from "next/head";
import React, { useState } from "react";
import { useSelector } from "react-redux";
import axios from "axios";
import { toast } from "react-toastify";
import SidebarLayout from "@/component/SidebarLayout";

export default function ProfilePage() {
  const user = useSelector(selectuser);
  const [loginHistory, setLoginHistory] = useState<any[]>([]);
  const [appStats, setAppStats] = useState({ total: 0, approved: 0, pending: 0, rejected: 0 });
  const [copiedUid, setCopiedUid] = useState(false);

  React.useEffect(() => {
    if (!user?.uid) return;

    axios
      .get(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/history/${user.uid}`)
      .then((res) => setLoginHistory(Array.isArray(res.data) ? res.data : []))
      .catch(console.error);

    axios
      .get(`${process.env.NEXT_PUBLIC_API_URL}/api/application/mine`)
      .then((res) => {
        const userApps = Array.isArray(res.data) ? res.data : [];
        setAppStats({
          total: userApps.length,
          approved: userApps.filter((a: any) => a.status === "approved").length,
          pending: userApps.filter((a: any) => !a.status || a.status === "pending").length,
          rejected: userApps.filter((a: any) => a.status === "rejected").length,
        });
      })
      .catch(console.error);
  }, [user?.uid]);

  const handleCopyUid = () => {
    if (!user?.uid) return;
    navigator.clipboard.writeText(user.uid).then(() => {
      setCopiedUid(true);
      toast.success("User ID copied.");
      setTimeout(() => setCopiedUid(false), 2500);
    });
  };

  const statusBadge = (status: string) => {
    if (status === "Success" || status === "OTP Verified")
      return <span className="badge badge-approved">{status}</span>;
    if (status === "Pending OTP")
      return <span className="badge badge-pending">{status}</span>;
    return <span className="badge badge-rejected">{status}</span>;
  };

  const statCards = [
    { value: appStats.total,    label: "Total applications", color: "var(--color-brand-900)" },
    { value: appStats.approved, label: "Approved",           color: "var(--color-success-700)" },
    { value: appStats.pending,  label: "Pending review",     color: "var(--color-warning-700)" },
    { value: appStats.rejected, label: "Rejected",           color: "var(--color-error-600)" },
  ];

  return (
    <>
      <Head>
        <title>My Profile | InternArea</title>
      </Head>
      <SidebarLayout>
        <div className="portal-content-pad">
          <div className="card" style={{ marginBottom: 24, overflow: "hidden" }}>
            <div style={{ height: 104, background: "var(--color-neutral-950)" }} />

            <div style={{ padding: "0 28px 28px", position: "relative" }}>
              <div style={{ marginTop: -38, marginBottom: 16, display: "flex", alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
                <div
                  style={{
                    width: 78,
                    height: 78,
                    borderRadius: "var(--radius-full)",
                    border: "4px solid var(--color-surface)",
                    overflow: "hidden",
                    background: "var(--color-neutral-100)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {user?.photo ? (
                    <img src={user.photo} alt={user.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  ) : (
                    <User size={34} color="var(--color-neutral-400)" />
                  )}
                </div>

                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {user?.uid && (
                    <button
                      type="button"
                      onClick={handleCopyUid}
                      className="btn btn-outline btn-sm"
                      title="Copy your User ID to connect with peers"
                    >
                      {copiedUid ? <Check size={13} color="var(--color-success-600)" /> : <Copy size={13} />}
                      <span style={{ fontFamily: "var(--font-mono)" }}>UID: {user.uid.slice(0, 8)}…</span>
                    </button>
                  )}
                  <Link href="/userapplication" className="btn btn-secondary btn-sm">
                    View applications <ArrowRight size={13} />
                  </Link>
                </div>
              </div>

              <h1 style={{ fontSize: "var(--text-xl)", fontWeight: 800, color: "var(--color-neutral-950)", marginBottom: 4 }}>
                {user?.name || "Candidate Profile"}
              </h1>
              <div style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--color-neutral-500)", fontSize: "var(--text-sm)" }}>
                <Mail size={14} />
                <span>{user?.email || "Sign in to sync your profile"}</span>
              </div>

              <div style={{ marginTop: 20 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                  <span style={{ fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--color-neutral-700)" }}>
                    Profile strength
                  </span>
                  <span className="tabular-nums" style={{ fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--color-brand-900)" }}>
                    {user?.photo ? "75%" : "50%"}
                  </span>
                </div>
                <div style={{ height: 8, background: "var(--color-neutral-100)", borderRadius: "var(--radius-full)", overflow: "hidden" }}>
                  <div
                    style={{
                      height: "100%",
                      width: user?.photo ? "75%" : "50%",
                      background: "var(--color-brand-700)",
                      borderRadius: "var(--radius-full)",
                    }}
                  />
                </div>
              </div>

              <div style={{ display: "flex", gap: 10, marginTop: 20, flexWrap: "wrap" }}>
                <Link href="/resume" className="btn btn-secondary btn-sm">
                  <FileText size={14} /> ATS Resume Builder
                </Link>
                <Link href="/pricing" className="btn btn-outline btn-sm">
                  <Briefcase size={14} /> Upgrade plan
                </Link>
              </div>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 16, marginBottom: 24 }} className="stats-grid">
            {statCards.map((stat) => (
              <div key={stat.label} className="card" style={{ padding: "20px", textAlign: "center" }}>
                <div className="tabular-nums" style={{ fontSize: "var(--text-3xl)", fontWeight: 800, color: stat.color, lineHeight: 1.05, marginBottom: 6 }}>
                  {stat.value}
                </div>
                <div style={{ fontSize: "var(--text-xs)", color: "var(--color-neutral-500)", fontWeight: 600 }}>
                  {stat.label}
                </div>
              </div>
            ))}
          </div>

          <div className="card" style={{ overflow: "hidden" }}>
            <div style={{ padding: "20px 24px", borderBottom: "1px solid var(--border-subtle)", display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 36, height: 36, borderRadius: "var(--radius-sm)", background: "var(--color-brand-50)", color: "var(--color-brand-700)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Shield size={18} />
              </div>
              <div>
                <h2 style={{ fontSize: "var(--text-md)", fontWeight: 700, color: "var(--color-neutral-950)", margin: 0 }}>
                  Recent login activity
                </h2>
                <p style={{ fontSize: "var(--text-xs)", color: "var(--color-neutral-500)", margin: "2px 0 0" }}>
                  Devices and browsers accessing your account
                </p>
              </div>
            </div>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "var(--color-neutral-50)" }}>
                    {["Date & time", "Browser", "Device and OS", "IP address", "Status"].map((col) => (
                      <th
                        key={col}
                        style={{
                          padding: "12px 20px",
                          textAlign: "left",
                          fontSize: "var(--text-xs)",
                          fontWeight: 700,
                          color: "var(--color-neutral-600)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {loginHistory.length === 0 && (
                    <tr>
                      <td colSpan={5} style={{ padding: "36px", textAlign: "center", color: "var(--color-neutral-500)", fontSize: "var(--text-sm)" }}>
                        No recent login activity found.
                      </td>
                    </tr>
                  )}
                  {loginHistory.map((record, i) => (
                    <tr
                      key={record._id}
                      style={{
                        borderTop: "1px solid var(--border-subtle)",
                        background: i % 2 === 0 ? "transparent" : "var(--color-neutral-50)",
                      }}
                    >
                      <td className="tabular-nums" style={{ padding: "12px 20px", fontSize: "var(--text-xs)", color: "var(--color-neutral-600)", whiteSpace: "nowrap" }}>
                        {new Date(record.createdAt).toLocaleString("en-IN")}
                      </td>
                      <td style={{ padding: "12px 20px", fontSize: "var(--text-sm)", color: "var(--color-neutral-900)", fontWeight: 600 }}>
                        {record.browser}
                      </td>
                      <td style={{ padding: "12px 20px", fontSize: "var(--text-xs)", color: "var(--color-neutral-700)" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          {record.deviceType === "Mobile" ? <Smartphone size={13} /> : <Monitor size={13} />}
                          {record.deviceType} / {record.os}
                        </div>
                      </td>
                      <td style={{ padding: "12px 20px", fontSize: "var(--text-xs)", color: "var(--color-neutral-600)", fontFamily: "var(--font-mono)" }}>
                        {record.ipAddress}
                      </td>
                      <td style={{ padding: "12px 20px" }}>{statusBadge(record.status)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </SidebarLayout>

      <style>{`
        @media (max-width: 640px) {
          .stats-grid { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
        }
      `}</style>
    </>
  );
}
