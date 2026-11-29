import React from "react";
import Link from "next/link";
import { Briefcase, Linkedin, Twitter, Instagram, Youtube } from "lucide-react";

const footerSections = [
  {
    title: "For Job Seekers",
    links: [
      { label: "Browse Jobs", href: "/job" },
      { label: "Browse Internships", href: "/internship" },
      { label: "My Applications", href: "/userapplication" },
      { label: "ATS Resume Builder", href: "/resume" },
      { label: "Community Space", href: "/public-space" },
    ],
  },
  {
    title: "For Employers",
    links: [
      { label: "Post a Job", href: "/postjob" },
      { label: "Post an Internship", href: "/postinternship" },
      { label: "Employer Portal", href: "/adminlogin" },
      { label: "Pricing Plans", href: "/pricing" },
    ],
  },
  {
    title: "Platform",
    links: [
      { label: "Candidate Profile", href: "/profile" },
      { label: "Analytics Hub", href: "/analytics" },
      { label: "Reset Password", href: "/forgot-password" },
      { label: "Home", href: "/" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="no-print" style={{ background: "var(--color-neutral-950)", color: "var(--color-on-dark)" }}>
      <div className="page-container" style={{ paddingTop: 56, paddingBottom: 40 }}>
        <div
          style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr 1fr 1fr", gap: 40 }}
          className="footer-grid"
        >
          <div>
            <Link href="/" style={{ display: "inline-flex", alignItems: "center", gap: 10, textDecoration: "none", marginBottom: 14 }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  background: "var(--color-brand-700)",
                  borderRadius: "var(--radius-sm)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <Briefcase size={18} color="var(--color-on-primary)" />
              </div>
              <span style={{ fontWeight: 800, fontSize: "var(--text-lg)", color: "var(--color-on-dark)", lineHeight: 1 }}>
                Intern<span style={{ color: "var(--color-brand-400)" }}>Area</span>
              </span>
            </Link>

            <p style={{ fontSize: "var(--text-sm)", color: "var(--color-on-dark-muted)", lineHeight: 1.65, maxWidth: 260, margin: 0 }}>
              Job and internship board connecting candidates with hiring teams.
            </p>

            <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
              {[
                { Icon: Linkedin, label: "LinkedIn" },
                { Icon: Instagram, label: "Instagram" },
                { Icon: Twitter, label: "Twitter" },
                { Icon: Youtube, label: "YouTube" },
              ].map(({ Icon, label }) => (
                <a
                  key={label}
                  href="/"
                  aria-label={label}
                  style={{
                    width: 36,
                    height: 36,
                    background: "var(--color-surface-dark-soft)",
                    border: "1px solid var(--border-dark-subtle)",
                    borderRadius: "var(--radius-sm)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "var(--color-on-dark-muted)",
                    textDecoration: "none",
                  }}
                >
                  <Icon size={15} />
                </a>
              ))}
            </div>
          </div>

          {footerSections.map((section) => (
            <div key={section.title}>
              <h3
                style={{
                  fontSize: "var(--text-sm)",
                  fontWeight: 700,
                  color: "var(--color-on-dark)",
                  marginBottom: 14,
                }}
              >
                {section.title}
              </h3>
              <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 10 }}>
                {section.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      style={{
                        fontSize: "var(--text-sm)",
                        color: "var(--color-on-dark-muted)",
                        textDecoration: "none",
                      }}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div
          style={{
            marginTop: 40,
            paddingTop: 24,
            borderTop: "1px solid var(--border-dark-subtle)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 12,
          }}
        >
          <p style={{ fontSize: "var(--text-xs)", color: "var(--color-on-dark-muted)", margin: 0 }}>
            © {new Date().getFullYear()} InternArea
          </p>
          <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
            {["Privacy Policy", "Terms of Use", "Cookie Policy"].map((item) => (
              <Link
                key={item}
                href="/"
                style={{ fontSize: "var(--text-xs)", color: "var(--color-on-dark-muted)", textDecoration: "none" }}
              >
                {item}
              </Link>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .footer-grid {
            grid-template-columns: 1fr 1fr !important;
          }
        }
        @media (max-width: 540px) {
          .footer-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </footer>
  );
}
