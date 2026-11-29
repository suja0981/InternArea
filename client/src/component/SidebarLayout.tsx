import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { signOut } from "firebase/auth";
import { auth } from "../firebase/firebase";
import {
  LayoutDashboard,
  Briefcase,
  FileText,
  CreditCard,
  Users,
  MessageSquare,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  ArrowUpRight,
} from "lucide-react";
import { useSelector } from "react-redux";
import { selectuser } from "@/Feature/Userslice";

interface SidebarItem {
  href: string;
  label: string;
  icon: React.ReactNode;
}

const sidebarItems: SidebarItem[] = [
  { href: "/profile",         label: "Overview and Profile", icon: <LayoutDashboard size={18} /> },
  { href: "/userapplication", label: "My Applications",      icon: <FileText size={18} /> },
  { href: "/job",             label: "Browse Jobs",          icon: <Briefcase size={18} /> },
  { href: "/internship",      label: "Internships",          icon: <Users size={18} /> },
  { href: "/public-space",    label: "Community",            icon: <MessageSquare size={18} /> },
  { href: "/resume",          label: "ATS Resume",           icon: <FileText size={18} /> },
  { href: "/pricing",         label: "Pricing Plans",        icon: <CreditCard size={18} /> },
];

interface SidebarLayoutProps {
  children: React.ReactNode;
}

export default function SidebarLayout({ children }: SidebarLayoutProps) {
  const router = useRouter();
  const user = useSelector(selectuser);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) =>
    router.pathname === href || router.pathname.startsWith(href + "/");

  const handleLogout = () => signOut(auth);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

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
            <Link href="/" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none" }}>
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
                <Briefcase size={16} color="var(--color-on-primary)" />
              </div>
              <span style={{ fontWeight: 800, fontSize: "var(--text-md)", color: "var(--color-on-dark)" }}>
                Intern<span style={{ color: "var(--color-brand-400)" }}>Area</span>
              </span>
            </Link>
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
              <Briefcase size={16} color="var(--color-on-primary)" />
            </div>
          )}

          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation drawer"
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

        {!isCollapsed && user && (
          <div
            style={{
              padding: "14px 18px",
              borderBottom: "1px solid var(--border-dark-subtle)",
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}
          >
            <img
              src={user.photo || "/logo.png"}
              alt={user.name || "Profile"}
              style={{
                width: 38,
                height: 38,
                borderRadius: "var(--radius-full)",
                border: "2px solid var(--border-dark-strong)",
                objectFit: "cover",
                flexShrink: 0,
              }}
            />
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontSize: "var(--text-sm)",
                  fontWeight: 700,
                  color: "var(--color-on-dark)",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {user.name || "Candidate"}
              </div>
              <div
                style={{
                  fontSize: "var(--text-xs)",
                  color: "var(--color-on-dark-muted)",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {user.email}
              </div>
            </div>
          </div>
        )}

        <nav aria-label="Candidate navigation" style={{ flex: 1, padding: "14px 10px", display: "flex", flexDirection: "column", gap: 4 }}>
          {sidebarItems.map((item) => {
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
            {!isCollapsed && <span>Back to Homepage</span>}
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
            title={isCollapsed ? "Log out" : undefined}
          >
            <LogOut size={17} style={{ flexShrink: 0 }} />
            {!isCollapsed && <span>Log out</span>}
          </button>
        </div>
      </>
    );
  };

  return (
    <div className="app-shell">
      <div className="portal-mobile-bar no-print">
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: 8, textDecoration: "none" }}>
          <div style={{ width: 32, height: 32, background: "var(--color-brand-700)", borderRadius: "var(--radius-sm)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Briefcase size={15} color="var(--color-on-primary)" />
          </div>
          <span style={{ fontWeight: 800, fontSize: "var(--text-md)", color: "var(--color-on-dark)" }}>
            Intern<span style={{ color: "var(--color-brand-400)" }}>Area</span>
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation menu"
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
          aria-label="Candidate navigation"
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
              width: 270,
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
          width: collapsed ? 72 : 250,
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

      <main className="main-content">{children}</main>
    </div>
  );
}
