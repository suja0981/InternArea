import React from "react";
import Link from "next/link";
import { MapPin, Wifi, Clock, Bookmark, Star, ArrowRight } from "lucide-react";
import StatusBadge from "./StatusBadge";

export interface JobCardProps {
  _id: string;
  title: string;
  company: string;
  location?: string;
  workMode?: string;
  jobType?: "Internship" | "Full-time" | "Part-time" | "Contract" | "Freelance" | string;
  duration?: string;
  stipend?: string;
  ctc?: string;
  category?: string;
  aboutJob?: string;
  postedAt?: string;
  variant?: "default" | "compact" | "featured" | "applied";
  applicationStatus?: string;
  detailPath?: string;
  onSave?: () => void;
  isSaved?: boolean;
}

const COMPANY_PALETTES = [
  { bg: "var(--color-brand-50)",   text: "var(--color-brand-900)",   border: "var(--color-brand-200)" },
  { bg: "var(--color-accent-50)",  text: "var(--color-accent-600)",  border: "var(--color-accent-200)" },
  { bg: "var(--color-success-50)", text: "var(--color-success-700)", border: "var(--color-success-200)" },
  { bg: "var(--color-info-100)",   text: "var(--color-info-700)",    border: "var(--color-info-200)" },
  { bg: "var(--color-neutral-100)",text: "var(--color-neutral-900)", border: "var(--border-default)" },
];

function CompanyLogo({ company, size = 40 }: { company: string; size?: number }) {
  const safeName = (company || "I").trim();
  const idx = safeName.charCodeAt(0) % COMPANY_PALETTES.length;
  const palette = COMPANY_PALETTES[idx];

  return (
    <div
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        borderRadius: "var(--radius-md)",
        background: palette.bg,
        border: `1px solid ${palette.border}`,
        color: palette.text,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        fontWeight: 800,
        fontSize: Math.round(size * 0.44),
        letterSpacing: "-0.02em",
      }}
    >
      {safeName.charAt(0).toUpperCase()}
    </div>
  );
}

function MetaTag({ label, brand }: { label: string; brand?: boolean }) {
  return (
    <span
      className={brand ? "tag" : "tag-neutral"}
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding: "3px 10px",
        fontSize: "var(--text-xs)",
        fontWeight: 600,
        borderRadius: "var(--radius-full)",
        border: "1px solid",
        borderColor: brand ? "var(--color-brand-200)" : "var(--border-default)",
        background: brand ? "var(--color-brand-50)" : "var(--color-neutral-50)",
        color: brand ? "var(--color-brand-900)" : "var(--color-neutral-700)",
        whiteSpace: "nowrap",
      }}
    >
      {label}
    </span>
  );
}

function DefaultCard({ job }: { job: JobCardProps }) {
  const detailHref =
    job.detailPath ||
    `/${job.jobType === "Internship" ? "detailinternship" : "detailjob"}/${job._id}`;
  const compensation = job.ctc || job.stipend || null;

  return (
    <article
      className="card"
      style={{
        padding: "20px",
        display: "flex",
        flexDirection: "column",
        gap: 14,
        height: "100%",
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
          <CompanyLogo company={job.company} size={42} />
          <div style={{ minWidth: 0 }}>
            <h3
              style={{
                fontWeight: 700,
                fontSize: "var(--text-sm)",
                color: "var(--color-neutral-950)",
                lineHeight: 1.35,
                margin: 0,
                overflow: "hidden",
                textOverflow: "ellipsis",
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
              }}
            >
              {job.title}
            </h3>
            <div style={{ fontSize: "var(--text-xs)", color: "var(--color-neutral-500)", fontWeight: 500, marginTop: 2 }}>
              {job.company}
            </div>
          </div>
        </div>
        {job.onSave && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              job.onSave?.();
            }}
            style={{
              background: "transparent",
              border: "none",
              cursor: "pointer",
              color: job.isSaved ? "var(--color-brand-700)" : "var(--color-neutral-400)",
              minWidth: 36,
              minHeight: 36,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: "var(--radius-sm)",
              flexShrink: 0,
            }}
            aria-label={job.isSaved ? "Remove saved job" : "Save job"}
          >
            <Bookmark size={16} fill={job.isSaved ? "currentColor" : "none"} />
          </button>
        )}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        {job.location && (
          <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: "var(--text-xs)", color: "var(--color-neutral-600)" }}>
            <MapPin size={13} color="var(--color-neutral-400)" /> {job.location}
          </span>
        )}
        {job.workMode && (
          <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: "var(--text-xs)", color: "var(--color-neutral-600)" }}>
            <Wifi size={13} color="var(--color-neutral-400)" /> {job.workMode}
          </span>
        )}
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        {job.jobType && <MetaTag label={job.jobType} brand={job.jobType === "Internship"} />}
        {job.duration && <MetaTag label={job.duration} />}
        {job.category && <MetaTag label={job.category} />}
      </div>

      {compensation && (
        <div
          className="tabular-nums"
          style={{
            fontWeight: 700,
            fontSize: "var(--text-sm)",
            color: "var(--color-neutral-900)",
          }}
        >
          {compensation}
        </div>
      )}

      <div
        style={{
          marginTop: "auto",
          paddingTop: 12,
          borderTop: "1px solid var(--border-subtle)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
        }}
      >
        <Link
          href={detailHref}
          style={{
            fontSize: "var(--text-sm)",
            fontWeight: 700,
            color: "var(--color-brand-900)",
            textDecoration: "none",
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            minHeight: 36,
          }}
        >
          Apply now <ArrowRight size={14} />
        </Link>
        {job.postedAt && (
          <span style={{ fontSize: "var(--text-xs)", color: "var(--color-neutral-400)", display: "flex", alignItems: "center", gap: 4 }}>
            <Clock size={12} /> {job.postedAt}
          </span>
        )}
      </div>
    </article>
  );
}

function CompactCard({ job }: { job: JobCardProps }) {
  const detailHref =
    job.detailPath ||
    `/${job.jobType === "Internship" ? "detailinternship" : "detailjob"}/${job._id}`;
  const compensation = job.ctc || job.stipend || null;

  return (
    <article
      className="card"
      style={{
        padding: "16px 20px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 16,
        flexWrap: "wrap",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 14, flex: "1 1 260px", minWidth: 0 }}>
        <CompanyLogo company={job.company} size={44} />
        <div style={{ minWidth: 0, flex: 1 }}>
          <Link
            href={detailHref}
            style={{
              fontWeight: 700,
              fontSize: "var(--text-md)",
              color: "var(--color-neutral-950)",
              textDecoration: "none",
              display: "block",
              lineHeight: 1.3,
            }}
          >
            {job.title}
          </Link>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 4, flexWrap: "wrap" }}>
            <span style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--color-neutral-700)" }}>
              {job.company}
            </span>
            {job.location && (
              <span style={{ fontSize: "var(--text-xs)", color: "var(--color-neutral-500)", display: "inline-flex", alignItems: "center", gap: 3 }}>
                <MapPin size={11} /> {job.location}
              </span>
            )}
            {job.workMode && (
              <span style={{ fontSize: "var(--text-xs)", color: "var(--color-neutral-500)" }}>
                {job.workMode}
              </span>
            )}
          </div>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {job.jobType && <MetaTag label={job.jobType} brand={job.jobType === "Internship"} />}
          {job.duration && <MetaTag label={job.duration} />}
          {job.category && <MetaTag label={job.category} />}
        </div>

        {compensation && (
          <div
            className="tabular-nums"
            style={{
              fontWeight: 700,
              fontSize: "var(--text-sm)",
              color: "var(--color-neutral-900)",
              whiteSpace: "nowrap",
              minWidth: 96,
              textAlign: "right",
            }}
          >
            {compensation}
          </div>
        )}

        <Link href={detailHref} className="btn btn-secondary btn-sm" style={{ flexShrink: 0 }}>
          Apply <ArrowRight size={13} />
        </Link>
      </div>
    </article>
  );
}

function FeaturedCard({ job }: { job: JobCardProps }) {
  const detailHref =
    job.detailPath ||
    `/${job.jobType === "Internship" ? "detailinternship" : "detailjob"}/${job._id}`;
  const compensation = job.ctc || job.stipend || null;

  return (
    <article className="card-featured" style={{ padding: "24px", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: 16, right: 16 }}>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
            padding: "4px 10px",
            borderRadius: "var(--radius-full)",
            background: "var(--color-accent-600)",
            color: "var(--color-on-primary)",
            fontSize: "var(--text-xs)",
            fontWeight: 700,
          }}
        >
          <Star size={10} fill="currentColor" /> Featured
        </span>
      </div>

      <div style={{ display: "flex", alignItems: "flex-start", gap: 14, marginBottom: 14 }}>
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: "var(--radius-md)",
            background: "var(--color-surface-dark-mid)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            color: "var(--color-on-dark)",
            fontWeight: 800,
            fontSize: 18,
          }}
        >
          {job.company.charAt(0)}
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: "var(--text-md)", color: "var(--color-on-dark)" }}>{job.title}</div>
          <div style={{ fontSize: "var(--text-sm)", color: "var(--color-on-dark-muted)", marginTop: 2 }}>{job.company}</div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 16, marginBottom: 14, flexWrap: "wrap" }}>
        {job.location && <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: "var(--text-xs)", color: "var(--color-on-dark-muted)" }}><MapPin size={11} /> {job.location}</span>}
        {job.workMode && <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: "var(--text-xs)", color: "var(--color-on-dark-muted)" }}><Wifi size={11} /> {job.workMode}</span>}
      </div>

      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 14 }}>
        {[job.jobType, job.duration].filter(Boolean).map((tag, i) => (
          <span key={i} style={{ padding: "3px 10px", borderRadius: "var(--radius-full)", background: "var(--color-surface-dark-soft)", color: "var(--color-on-dark)", fontSize: "var(--text-xs)", fontWeight: 600 }}>{tag}</span>
        ))}
      </div>

      {job.aboutJob && (
        <p style={{ fontSize: "var(--text-sm)", color: "var(--color-on-dark-muted)", lineHeight: 1.6, marginBottom: 14, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
          {job.aboutJob}
        </p>
      )}

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "auto" }}>
        {compensation && <span className="tabular-nums" style={{ fontWeight: 700, fontSize: "var(--text-md)", color: "var(--color-on-dark)" }}>{compensation}</span>}
        <Link href={detailHref} className="btn btn-primary btn-sm">
          Apply now <ArrowRight size={13} />
        </Link>
      </div>
    </article>
  );
}

function AppliedCard({ job }: { job: JobCardProps }) {
  const detailHref = job.detailPath || `/detailapplication/${job._id}`;
  const compensation = job.ctc || job.stipend || null;

  return (
    <article className="card" style={{ padding: "18px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 14, flexWrap: "wrap" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, flex: "1 1 220px", minWidth: 0 }}>
        <CompanyLogo company={job.company} size={40} />
        <div style={{ minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: "var(--text-sm)", color: "var(--color-neutral-950)" }}>{job.title}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 4, flexWrap: "wrap" }}>
            <span style={{ fontSize: "var(--text-xs)", color: "var(--color-neutral-600)", fontWeight: 500 }}>{job.company}</span>
            {job.location && <span style={{ fontSize: "var(--text-xs)", color: "var(--color-neutral-500)" }}>{job.location}</span>}
            {compensation && <span className="tabular-nums" style={{ fontSize: "var(--text-xs)", color: "var(--color-neutral-500)" }}>{compensation}</span>}
          </div>
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        {job.applicationStatus && <StatusBadge status={job.applicationStatus} />}
        <Link href={detailHref} className="btn btn-secondary btn-sm">
          View <ArrowRight size={13} />
        </Link>
      </div>
    </article>
  );
}

export default function JobCard(props: JobCardProps) {
  const { variant = "default" } = props;

  switch (variant) {
    case "compact":  return <CompactCard job={props} />;
    case "featured": return <FeaturedCard job={props} />;
    case "applied":  return <AppliedCard job={props} />;
    default:         return <DefaultCard job={props} />;
  }
}
