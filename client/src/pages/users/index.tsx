import axios from "axios";
import { Search } from "lucide-react";
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import AdminLayout from "@/component/AdminLayout";
import Head from "next/head";

export default function AdminUsers() {
  const [users, setUsers] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const token = typeof window !== "undefined" ? localStorage.getItem("adminToken") : null;
        const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/users`, {
          headers: { "x-admin-token": token || "" },
        });
        setUsers(Array.isArray(res.data) ? res.data : []);
      } catch (error) {
        console.error("Failed to fetch users", error);
        toast.error("Failed to load user accounts");
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const filteredUsers = users.filter((user: any) => {
    const term = searchTerm.toLowerCase();
    return (
      (user.displayName || "").toLowerCase().includes(term) ||
      (user.email || "").toLowerCase().includes(term) ||
      (user.plan || "").toLowerCase().includes(term)
    );
  });

  const getPlanBadge = (plan: string) => {
    const p = (plan || "Free").toLowerCase();
    if (p === "gold")
      return <span className="badge" style={{ background: "var(--color-accent-50)", color: "var(--color-accent-700)", border: "1px solid var(--color-accent-200)" }}>Gold Plan</span>;
    if (p === "silver")
      return <span className="badge" style={{ background: "var(--color-brand-50)", color: "var(--color-brand-900)", border: "1px solid var(--color-brand-200)" }}>Silver Plan</span>;
    if (p === "bronze")
      return <span className="badge" style={{ background: "var(--color-warning-50)", color: "var(--color-warning-800)", border: "1px solid var(--color-warning-200)" }}>Bronze Plan</span>;
    return <span className="badge badge-pending">Free Plan</span>;
  };

  return (
    <>
      <Head>
        <title>Manage Users | Admin</title>
      </Head>

      <AdminLayout
        title="Manage Platform Users"
        subtitle="Review registered accounts, subscription tiers, and connection metrics."
      >
        <div className="card" style={{ overflow: "hidden" }}>
          <div style={{ padding: "16px 20px", borderBottom: "1px solid var(--border-subtle)", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
            <div style={{ position: "relative", minWidth: 240, flex: "1 1 280px" }}>
              <Search size={15} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--color-neutral-400)" }} />
              <label htmlFor="admin-users-search" className="sr-only">Search users</label>
              <input
                id="admin-users-search"
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by name, email, or plan…"
                className="input input-sm"
                style={{ paddingLeft: 36 }}
              />
            </div>
            <div className="tabular-nums" style={{ fontSize: "var(--text-xs)", color: "var(--color-neutral-600)", fontWeight: 700 }}>
              Total: {filteredUsers.length} users
            </div>
          </div>

          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "var(--color-neutral-50)", borderBottom: "1px solid var(--border-subtle)" }}>
                  {["User", "Email", "Subscription plan", "Apps (month)", "Connections", "Joined"].map((col) => (
                    <th
                      key={col}
                      style={{
                        padding: "12px 18px",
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
                {loading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <tr key={i}>
                      <td colSpan={6} style={{ padding: "14px 18px" }}>
                        <div className="skeleton" style={{ height: 30, borderRadius: "var(--radius-sm)" }} />
                      </td>
                    </tr>
                  ))
                ) : filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ padding: "48px 20px", textAlign: "center", color: "var(--color-neutral-500)", fontSize: "var(--text-sm)" }}>
                      No registered users found matching your search.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u: any) => (
                    <tr key={u._id || u.uid} style={{ borderBottom: "1px solid var(--border-subtle)" }}>
                      <td style={{ padding: "12px 18px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                          {u.photoURL ? (
                            <img src={u.photoURL} alt={u.displayName} style={{ width: 36, height: 36, borderRadius: "var(--radius-full)", objectFit: "cover", flexShrink: 0 }} />
                          ) : (
                            <div style={{ width: 36, height: 36, borderRadius: "var(--radius-full)", background: "var(--color-brand-50)", color: "var(--color-brand-900)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 14, flexShrink: 0 }}>
                              {(u.displayName || "U").charAt(0)}
                            </div>
                          )}
                          <div>
                            <div style={{ fontWeight: 700, fontSize: "var(--text-sm)", color: "var(--color-neutral-950)" }}>
                              {u.displayName || "Unnamed User"}
                            </div>
                            <div style={{ fontSize: "11px", color: "var(--color-neutral-500)", fontFamily: "var(--font-mono)" }}>
                              UID: {u.uid?.slice(0, 8)}…
                            </div>
                          </div>
                        </div>
                      </td>

                      <td style={{ padding: "12px 18px", fontSize: "var(--text-sm)", color: "var(--color-neutral-700)" }}>
                        {u.email || "No email"}
                      </td>

                      <td style={{ padding: "12px 18px" }}>{getPlanBadge(u.plan)}</td>

                      <td className="tabular-nums" style={{ padding: "12px 18px", fontSize: "var(--text-sm)", color: "var(--color-neutral-900)", fontWeight: 700 }}>
                        {u.applicationsThisMonth || 0}
                      </td>

                      <td className="tabular-nums" style={{ padding: "12px 18px", fontSize: "var(--text-xs)", color: "var(--color-neutral-600)" }}>
                        {u.friends?.length || 0} connections
                      </td>

                      <td className="tabular-nums" style={{ padding: "12px 18px", fontSize: "var(--text-xs)", color: "var(--color-neutral-600)", whiteSpace: "nowrap" }}>
                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" }) : "-"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </AdminLayout>
    </>
  );
}
