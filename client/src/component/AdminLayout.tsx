import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import axios from "axios";
import {
  LayoutDashboard,
  FileText,
  Briefcase,
  Send,
  Users,
  BarChart,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Shield,
  ArrowUpRight,
  Menu,
  X,
} from "lucide-react";

interface AdminSidebarItem {
  href: string;
  label: string;
  icon: React.ReactNode;
}

const adminSidebarItems: AdminSidebarItem[] = [
  { href: "/adminpanel",     label: "Dashboard",       icon: <LayoutDashboard size={18} /> },
  { href: "/applications",   label: "Applications",    icon: <FileText size={18} /> },
  { href: "/postjob",        label: "Post Job",        icon: <Briefcase size={18} /> },
  { href: "/postinternship", label: "Post Internship", icon: <Send size={18} /> },
  { href: "/users",          label: "Manage Users",    icon: <Users size={18} /> },
  { href: "/analytics",      label: "Analytics",       icon: <BarChart size={18} /> },
  { href: "/settings",       label: "Settings",        icon: <Settings size={18} /> },
];

interface AdminLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
}

export default function AdminLayout({ children, title, subtitle }: AdminLayoutProps) {
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const token = typeof window !== "undefined" ? localStorage.getItem("adminToken") : null;
    if (!token) {
      router.replace("/adminlogin");
      return;
    }
    let active = true;
    axios
      .get(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/verify`, {
        headers: { "x-admin-token": token },
      })
      .then(() => {
        if (active) setAuthorized(true);
      })
      .catch(() => {
        localStorage.removeItem("adminToken");
        if (active) router.replace("/adminlogin");
      });
    return () => {
      active = false;
    };
  }, [router]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const isActive = (href: string) => router.pathname === href;

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    router.push("/adminlogin");
  };

  if (!authorized) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--color-neutral-950)" }}>
        <div
          aria-label="Verifying administrator session"
          style={{
            width: 36,
            height: 36,
            border: "3px solid var(--border-dark-subtle)",
            borderTopColor: "var(--color-brand-400)",
            borderRadius: "50%",
            animation: "spin 0.7s linear infinite",
          }}
        />
      </div>
    );
  }

  const SidebarInner = ({ isMobile = false }: { isMobile?: boolean }) => {
    const isCollapsed = isMobile ? false : collapsed;
    return (
      <>
        <div
          style={{
            padding: isCollapsed ? "18px 14px" : "18px 20px",
            borderBottom: "1px solid var(--border-dark-subtle)",
            display: "flex",
            alignItems: "center",
            justifyContent: isCollapsed ? "center" : "space-between",
            gap: 10,
          }}
        >
          {!isCollapsed ? (
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div
                style={{
                  width: 34,
                  height: 34,
                  background: "var(--color-brand-700)",
                  borderRadius: "var(--radius-sm)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <Shield size={16} color="var(--color-on-primary)" />
              </div>
              <span style={{ fontWeight: 800, fontSize: "var(--text-md)", color: "var(--color-on-dark)" }}>
                Admin<span style={{ color: "var(--color-brand-400)" }}>Ops</span>
              </span>
            </div>
          ) : (
            <div
              style={{
                width: 34,
                height: 34,
                background: "var(--color-brand-700)",
                borderRadius: "var(--radius-sm)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Shield size={16} color="var(--color-on-primary)" />
            </div>
          )}

          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close admin menu"
              style={{
                width: 36,
                height: 36,
                background: "var(--color-surface-dark-soft)",
                border: "none",
                borderRadius: "var(--radius-full)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                color: "var(--color-on-dark)",
              }}
            >
              <X size={16} />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCollapsed(!collapsed)}
              style={{
                width: 28,
                height: 28,
                background: "var(--color-surface-dark-soft)",
                border: "none",
                borderRadius: "var(--radius-full)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                color: "var(--color-on-dark-muted)",
                flexShrink: 0,
              }}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {collapsed ? <ChevronRight size={13} /> : <ChevronLeft size={13} />}
            </button>
          )}
        </div>

        <nav aria-label="Admin navigation" style={{ flex: 1, padding: "14px 10px", display: "flex", flexDirection: "column", gap: 4 }}>
          {adminSidebarItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                title={isCollapsed ? item.label : undefined}
                aria-current={active ? "page" : undefined}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: isCollapsed ? 0 : 12,
                  justifyContent: isCollapsed ? "center" : "flex-start",
                  minHeight: 42,
                  padding: isCollapsed ? "10px" : "10px 14px",
                  borderRadius: "var(--radius-sm)",
                  color: active ? "var(--color-on-primary)" : "var(--color-on-dark-muted)",
                  background: active ? "var(--color-brand-700)" : "transparent",
                  textDecoration: "none",
                  fontSize: "var(--text-sm)",
                  fontWeight: active ? 700 : 500,
                  whiteSpace: "nowrap",
                }}
              >
                <span style={{ flexShrink: 0 }}>{item.icon}</span>
                {!isCollapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div style={{ padding: "10px", borderTop: "1px solid var(--border-dark-subtle)", display: "flex", flexDirection: "column", gap: 4 }}>
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: isCollapsed ? 0 : 10,
              justifyContent: isCollapsed ? "center" : "flex-start",
              minHeight: 38,
              padding: "8px 12px",
              color: "var(--color-brand-400)",
              fontSize: "var(--text-xs)",
              textDecoration: "none",
              borderRadius: "var(--radius-sm)",
              fontWeight: 600,
            }}
          >
            <ArrowUpRight size={15} style={{ flexShrink: 0 }} />
            {!isCollapsed && <span>View Main Website</span>}
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            style={{
              display: "flex",
              alignItems: "center",
              gap: isCollapsed ? 0 : 12,
              justifyContent: isCollapsed ? "center" : "flex-start",
              width: "100%",
              minHeight: 42,
              padding: isCollapsed ? "10px" : "10px 12px",
              borderRadius: "var(--radius-sm)",
              color: "var(--color-on-dark-muted)",
              background: "transparent",
              border: "none",
              cursor: "pointer",
              fontSize: "var(--text-sm)",
              fontWeight: 500,
            }}
            title={isCollapsed ? "Sign Out" : undefined}
          >
            <LogOut size={16} style={{ flexShrink: 0 }} />
            {!isCollapsed && <span>Sign Out</span>}
          </button>
        </div>
      </>
    );
  };

  return (
    <div className="app-shell">
      <div className="portal-mobile-bar no-print">
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 32, height: 32, background: "var(--color-brand-700)", borderRadius: "var(--radius-sm)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Shield size={15} color="var(--color-on-primary)" />
          </div>
          <span style={{ fontWeight: 800, fontSize: "var(--text-md)", color: "var(--color-on-dark)" }}>
            Admin<span style={{ color: "var(--color-brand-400)" }}>Ops</span>
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open admin menu"
          style={{
            width: 40,
            height: 40,
            borderRadius: "var(--radius-sm)",
            background: "var(--color-surface-dark-soft)",
            border: "1px solid var(--border-dark-subtle)",
            color: "var(--color-on-dark)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
          }}
        >
          <Menu size={18} />
        </button>
      </div>

      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Admin navigation"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: "var(--z-modal)" as any,
            background: "var(--color-overlay)",
            display: "flex",
          }}
          onClick={() => setMobileOpen(false)}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            style={{
              width: 264,
              maxWidth: "85%",
              height: "100%",
              background: "var(--color-neutral-950)",
              display: "flex",
              flexDirection: "column",
              overflowY: "auto",
            }}
          >
            <SidebarInner isMobile />
          </aside>
        </div>
      )}

      <aside
        className="portal-desktop-sidebar no-print"
        style={{
          width: collapsed ? 72 : 244,
          flexShrink: 0,
          background: "var(--color-neutral-950)",
          flexDirection: "column",
          position: "sticky",
          top: 0,
          height: "100vh",
          overflowY: "auto",
          overflowX: "hidden",
          zIndex: 10,
          borderRight: "1px solid var(--border-dark-subtle)",
        }}
      >
        <SidebarInner />
      </aside>

      <main className="main-content">
        <div className="portal-content-pad">
          {title && (
            <div style={{ marginBottom: 24 }}>
              <h1 className="heading-page" style={{ fontSize: "clamp(1.5rem, 2.5vw, 1.875rem)", marginBottom: 4 }}>
                {title}
              </h1>
              {subtitle && (
                <p style={{ fontSize: "var(--text-sm)", color: "var(--color-neutral-500)", margin: 0 }}>
                  {subtitle}
                </p>
              )}
            </div>
          )}
          {children}
        </div>
      </main>
    </div>
  );
}
