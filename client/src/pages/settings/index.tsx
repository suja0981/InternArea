import React, { useEffect, useState } from "react";
import axios from "axios";
import { Save, Shield, Bell, Globe } from "lucide-react";
import { toast } from "react-toastify";
import AdminLayout from "@/component/AdminLayout";
import Head from "next/head";

const DEFAULT_SETTINGS = {
  brandName: "InternArea",
  supportEmail: "support@internarea.com",
  freeLimit: 1,
  bronzeLimit: 3,
  silverLimit: 5,
  notifyApplications: true,
  notifyUpgrades: true,
};

export default function AdminSettings() {
  const [config, setConfig] = useState(DEFAULT_SETTINGS);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const token = typeof window !== "undefined" ? localStorage.getItem("adminToken") : null;
    if (!token) return;
    axios
      .get(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/settings`, {
        headers: { "x-admin-token": token },
      })
      .then((res) => setConfig({ ...DEFAULT_SETTINGS, ...res.data }))
      .catch((err) => console.error("Failed to load settings", err));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = typeof window !== "undefined" ? localStorage.getItem("adminToken") : null;
    if (!token) return;
    setSaving(true);
    try {
      const res = await axios.put(
        `${process.env.NEXT_PUBLIC_API_URL}/api/admin/settings`,
        config,
        { headers: { "x-admin-token": token } }
      );
      setConfig({ ...DEFAULT_SETTINGS, ...res.data });
      toast.success("Platform settings saved.");
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Failed to save platform settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Head>
        <title>Settings | Admin</title>
      </Head>

      <AdminLayout
        title="Platform Settings"
        subtitle="Manage global system preferences, notifications, and subscription limits."
      >
        <div className="card" style={{ maxWidth: 780, padding: "32px" }}>
          <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: 26 }}>
            <div>
              <h2 style={{ fontSize: "var(--text-sm)", fontWeight: 700, color: "var(--color-brand-900)", marginBottom: 14, display: "flex", alignItems: "center", gap: 8 }}>
                <Globe size={16} /> General platform config
              </h2>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }} className="settings-grid">
                <div>
                  <label htmlFor="set-brand" style={{ display: "block", fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--color-neutral-700)", marginBottom: 6 }}>
                    Platform Brand Name
                  </label>
                  <input
                    id="set-brand"
                    type="text"
                    value={config.brandName}
                    onChange={(e) => setConfig({ ...config, brandName: e.target.value })}
                    className="input"
                  />
                </div>
                <div>
                  <label htmlFor="set-email" style={{ display: "block", fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--color-neutral-700)", marginBottom: 6 }}>
                    Support Contact Email
                  </label>
                  <input
                    id="set-email"
                    type="email"
                    value={config.supportEmail}
                    onChange={(e) => setConfig({ ...config, supportEmail: e.target.value })}
                    className="input"
                  />
                </div>
              </div>
            </div>

            <div style={{ borderTop: "1px solid var(--border-subtle)", paddingTop: 22 }}>
              <h2 style={{ fontSize: "var(--text-sm)", fontWeight: 700, color: "var(--color-brand-900)", marginBottom: 14, display: "flex", alignItems: "center", gap: 8 }}>
                <Shield size={16} /> Subscription application limits
              </h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }} className="settings-grid-3">
                <div>
                  <label htmlFor="set-free" style={{ display: "block", fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--color-neutral-700)", marginBottom: 6 }}>
                    Free Tier (Apps/Mo)
                  </label>
                  <input
                    id="set-free"
                    type="number"
                    min={1}
                    value={config.freeLimit}
                    onChange={(e) => setConfig({ ...config, freeLimit: Number(e.target.value) })}
                    className="input"
                  />
                </div>
                <div>
                  <label htmlFor="set-bronze" style={{ display: "block", fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--color-neutral-700)", marginBottom: 6 }}>
                    Bronze Tier (Apps/Mo)
                  </label>
                  <input
                    id="set-bronze"
                    type="number"
                    min={1}
                    value={config.bronzeLimit}
                    onChange={(e) => setConfig({ ...config, bronzeLimit: Number(e.target.value) })}
                    className="input"
                  />
                </div>
                <div>
                  <label htmlFor="set-silver" style={{ display: "block", fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--color-neutral-700)", marginBottom: 6 }}>
                    Silver Tier (Apps/Mo)
                  </label>
                  <input
                    id="set-silver"
                    type="number"
                    min={1}
                    value={config.silverLimit}
                    onChange={(e) => setConfig({ ...config, silverLimit: Number(e.target.value) })}
                    className="input"
                  />
                </div>
              </div>
            </div>

            <div style={{ borderTop: "1px solid var(--border-subtle)", paddingTop: 22 }}>
              <h2 style={{ fontSize: "var(--text-sm)", fontWeight: 700, color: "var(--color-brand-900)", marginBottom: 14, display: "flex", alignItems: "center", gap: 8 }}>
                <Bell size={16} /> Notifications &amp; alerts
              </h2>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", minHeight: 36 }}>
                  <input
                    type="checkbox"
                    checked={config.notifyApplications}
                    onChange={(e) => setConfig({ ...config, notifyApplications: e.target.checked })}
                    style={{ accentColor: "var(--color-brand-700)", width: 17, height: 17 }}
                  />
                  <span style={{ fontSize: "var(--text-sm)", color: "var(--color-neutral-800)" }}>
                    Send email notifications when new candidates apply
                  </span>
                </label>
                <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", minHeight: 36 }}>
                  <input
                    type="checkbox"
                    checked={config.notifyUpgrades}
                    onChange={(e) => setConfig({ ...config, notifyUpgrades: e.target.checked })}
                    style={{ accentColor: "var(--color-brand-700)", width: 17, height: 17 }}
                  />
                  <span style={{ fontSize: "var(--text-sm)", color: "var(--color-neutral-800)" }}>
                    Alert admins when subscription upgrades occur
                  </span>
                </label>
              </div>
            </div>

            <div style={{ borderTop: "1px solid var(--border-subtle)", paddingTop: 22, display: "flex", justifyContent: "flex-end" }}>
              <button type="submit" disabled={saving} className="btn btn-primary">
                <Save size={16} /> {saving ? "Saving…" : "Save Configurations"}
              </button>
            </div>
          </form>
        </div>
      </AdminLayout>

      <style>{`
        @media (max-width: 640px) {
          .settings-grid, .settings-grid-3 { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </>
  );
}
