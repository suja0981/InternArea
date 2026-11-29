import Link from "next/link";
import { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  MapPin,
  IndianRupee,
  Briefcase,
  Calendar,
  Clock,
  Star,
  Users,
  CheckCircle,
  X,
  Zap,
  Building2,
  Timer,
} from "lucide-react";
import axios from "axios";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";
import { selectuser } from "@/Feature/Userslice";
import Head from "next/head";
import Navbar from "@/component/Navbar";
import Footer from "@/component/Footer";

const AVAILABILITY_OPTIONS = [
  "Yes, I am available to join immediately",
  "No, I am currently on notice period",
  "No, I will have to serve notice period",
  "Other",
];

export default function OpportunityDetail({ kind }: { kind: "job" | "internship" }) {
  const user = useSelector(selectuser);
  const router = useRouter();
  const { id } = router.query;

  const isJob = kind === "job";
  const endpoint = isJob ? "job" : "internship";
  const backHref = isJob ? "/job" : "/internship";
  const backLabel = isJob ? "Back to Jobs" : "Back to Internships";

  const [item, setItem] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [coverLetter, setCoverLetter] = useState("");
  const [availability, setAvailability] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsModalOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    setNotFound(false);
    axios
      .get(`${process.env.NEXT_PUBLIC_API_URL}/api/${endpoint}/${id}`)
      .then((res) => {
        if (active) setItem(res.data);
      })
      .catch((err) => {
        console.error(err);
        if (active) setNotFound(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, endpoint]);

  const openApplyModal = () => {
    if (!user) {
      toast.info("Please sign in first to apply.");
      return;
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async () => {
    if (!user) {
      toast.error("Please log in to submit an application.");
      return;
    }
    if (!coverLetter.trim()) {
      toast.error("Please write a cover letter");
      return;
    }
    if (!availability) {
      toast.error("Please select your availability");
      return;
    }
    setSubmitting(true);
    try {
      await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/application`, {
        category: item.category,
        company: item.company,
        coverLetter,
        user,
        Application: id,
        availability,
      });
      toast.success("Application submitted successfully.");
      setIsModalOpen(false);
      router.push(backHref);
    } catch (error: any) {
      if (error.response?.status === 403 && error.response?.data?.error === "Limit_Exceeded") {
        toast.error(error.response.data.message);
        router.push("/pricing");
      } else {
        toast.error(error.response?.data?.message || "Failed to submit application");
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <main style={{ background: "var(--color-background)", minHeight: "75vh", padding: "36px 0" }}>
          <div className="page-container">
            <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) 320px", gap: 28 }} className="detail-grid">
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div className="skeleton" style={{ height: 190, borderRadius: "var(--radius-lg)" }} />
                <div className="skeleton" style={{ height: 160, borderRadius: "var(--radius-lg)" }} />
              </div>
              <div className="skeleton" style={{ height: 320, borderRadius: "var(--radius-lg)" }} />
            </div>
          </div>
        </main>
        <Footer />
        <style>{`@media (max-width: 900px) { .detail-grid { grid-template-columns: minmax(0, 1fr) !important; } }`}</style>
      </>
    );
  }

  if (notFound || !item) {
    return (
      <>
        <Navbar />
        <main style={{ background: "var(--color-background)", minHeight: "75vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "36px 16px" }}>
          <div className="card" style={{ padding: "40px 32px", textAlign: "center", maxWidth: 440 }}>
            <h1 style={{ fontSize: "var(--text-xl)", fontWeight: 700, marginBottom: 8 }}>
              {isJob ? "Job listing not found" : "Internship listing not found"}
            </h1>
            <p style={{ fontSize: "var(--text-sm)", color: "var(--color-neutral-600)", marginBottom: 22 }}>
              This opportunity may have closed or the link is invalid.
            </p>
            <Link href={backHref} className="btn btn-primary">{backLabel}</Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  const openings = item.numberOfOpening || item.numberOfopning || "1";
  const compValue = isJob ? item.CTC || "Not disclosed" : item.stipend || "Stipend not disclosed";
  const startVal = isJob ? item.StartDate || "Immediately" : item.startDate || item.StartDate || "Immediate";

  const metaTags = isJob
    ? [
        { icon: <MapPin size={15} />, label: item.location },
        { icon: <IndianRupee size={15} />, label: compValue },
        { icon: <Briefcase size={15} />, label: item.Experience || "Experience not specified" },
        { icon: <Users size={15} />, label: `${openings} opening${Number(openings) > 1 ? "s" : ""}` },
      ].filter((t) => t.label)
    : [
        { icon: <MapPin size={15} />, label: item.location },
        { icon: <IndianRupee size={15} />, label: compValue },
        { icon: <Timer size={15} />, label: item.duration },
        { icon: <Calendar size={15} />, label: item.startDate || item.StartDate },
        { icon: <Users size={15} />, label: `${openings} opening${Number(openings) > 1 ? "s" : ""}` },
      ].filter((t) => t.label);

  const sections = [
    {
      title: isJob ? "About the Job" : "About the Internship",
      content: isJob ? item.aboutJob : item.aboutInternship || item.aboutJob,
    },
    { title: "Who Can Apply", content: item.whoCanApply },
    { title: "Perks & Benefits", content: item.perks },
    { title: "Additional Info", content: item.AdditionalInfo || item.additionalInfo },
  ].filter((s) => s.content);

  const overviewRows = isJob
    ? [
        { icon: <Calendar size={16} />, label: "Start Date", value: startVal },
        { icon: <IndianRupee size={16} />, label: "CTC", value: item.CTC || "Not disclosed" },
        { icon: <Briefcase size={16} />, label: "Experience", value: item.Experience || "Not specified" },
        { icon: <MapPin size={16} />, label: "Location", value: item.location },
        { icon: <Users size={16} />, label: "Openings", value: openings },
        { icon: <Star size={16} />, label: "Category", value: item.category },
      ]
    : [
        { icon: <Calendar size={16} />, label: "Start Date", value: startVal },
        { icon: <Timer size={16} />, label: "Duration", value: item.duration },
        { icon: <IndianRupee size={16} />, label: "Stipend", value: item.stipend || "Not disclosed" },
        { icon: <MapPin size={16} />, label: "Location", value: item.location },
        { icon: <Users size={16} />, label: "Openings", value: openings },
        { icon: <Star size={16} />, label: "Category", value: item.category },
      ];

  const pageTitle = isJob
    ? `${item.title} at ${item.company} | InternArea`
    : `${item.title} Internship at ${item.company} | InternArea`;

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
        <meta name="description" content={`Apply for ${item.title} at ${item.company}. ${item.location}. ${compValue}`} />
      </Head>

      <Navbar />

      <div style={{ background: "var(--color-background)", minHeight: "100vh", paddingBottom: 80 }}>
        <div style={{ borderBottom: "1px solid var(--border-subtle)", background: "var(--color-surface)", padding: "12px 0" }}>
          <div className="page-container">
            <Link
              href={backHref}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                fontSize: "var(--text-sm)",
                color: "var(--color-neutral-600)",
                fontWeight: 600,
              }}
            >
              <ArrowLeft size={15} /> {backLabel}
            </Link>
          </div>
        </div>

        <div className="page-container" style={{ paddingTop: 28 }}>
          <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) 320px", gap: 28, alignItems: "start" }} className="detail-grid">
            <div>
              <div className="card" style={{ padding: "28px", marginBottom: 20 }}>
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, marginBottom: 20, flexWrap: "wrap" }}>
                  <div style={{ display: "flex", alignItems: "flex-start", gap: 16 }}>
                    <div
                      style={{
                        width: 56,
                        height: 56,
                        borderRadius: "var(--radius-md)",
                        background: "var(--color-brand-700)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "var(--color-on-primary)",
                        fontSize: 24,
                        fontWeight: 800,
                        flexShrink: 0,
                      }}
                    >
                      {item.company?.charAt(0)}
                    </div>
                    <div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "3px 10px", background: "var(--color-success-100)", color: "var(--color-success-700)", borderRadius: "var(--radius-full)", fontSize: "var(--text-xs)", fontWeight: 700 }}>
                          <Zap size={11} fill="currentColor" /> Actively Hiring
                        </span>
                        {!isJob && <span className="tag">Internship</span>}
                      </div>
                      <h1 style={{ fontSize: "clamp(1.375rem, 2.5vw, 1.75rem)", fontWeight: 800, color: "var(--color-neutral-950)", marginBottom: 4, lineHeight: 1.2 }}>
                        {item.title}
                      </h1>
                      <div style={{ fontSize: "var(--text-md)", color: "var(--color-neutral-600)", fontWeight: 600 }}>
                        {item.company}
                      </div>
                    </div>
                  </div>
                  <button type="button" onClick={openApplyModal} className="btn btn-primary" style={{ flexShrink: 0 }}>
                    Apply now
                  </button>
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: 14, padding: "16px 0", borderTop: "1px solid var(--border-subtle)", borderBottom: "1px solid var(--border-subtle)" }}>
                  {metaTags.map((tag, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "var(--text-sm)", color: "var(--color-neutral-700)", fontWeight: 500 }}>
                      <span style={{ color: "var(--color-brand-700)" }}>{tag.icon}</span>
                      {tag.label}
                    </div>
                  ))}
                </div>

                {item.createdAt && (
                  <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 6, fontSize: "var(--text-xs)", color: "var(--color-neutral-500)" }}>
                    <Clock size={12} /> Posted on {new Date(item.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
                  </div>
                )}
              </div>

              {item.aboutCompany && (
                <div className="card" style={{ padding: "24px", marginBottom: 16 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                    <Building2 size={18} color="var(--color-brand-700)" />
                    <h2 style={{ fontSize: "var(--text-lg)", fontWeight: 700, color: "var(--color-neutral-950)", margin: 0 }}>
                      About {item.company}
                    </h2>
                  </div>
                  <p style={{ fontSize: "var(--text-sm)", color: "var(--color-neutral-700)", lineHeight: 1.75, margin: 0 }}>
                    {item.aboutCompany}
                  </p>
                </div>
              )}

              {sections.map((section) => (
                <div key={section.title} className="card" style={{ padding: "24px", marginBottom: 16 }}>
                  <h2 style={{ fontSize: "var(--text-lg)", fontWeight: 700, color: "var(--color-neutral-950)", marginBottom: 10 }}>
                    {section.title}
                  </h2>
                  <p style={{ fontSize: "var(--text-sm)", color: "var(--color-neutral-700)", lineHeight: 1.75, whiteSpace: "pre-line", margin: 0 }}>
                    {section.content}
                  </p>
                </div>
              ))}
            </div>

            <aside>
              <div className="card" style={{ padding: "24px", position: "sticky", top: 82 }}>
                <h3 style={{ fontSize: "var(--text-md)", fontWeight: 700, color: "var(--color-neutral-950)", marginBottom: 16 }}>
                  {isJob ? "Job Overview" : "Internship Overview"}
                </h3>
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  {overviewRows
                    .filter((r) => r.value)
                    .map((row) => (
                      <div key={row.label} style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                        <span style={{ color: "var(--color-brand-700)", marginTop: 2, flexShrink: 0 }}>{row.icon}</span>
                        <div>
                          <div style={{ fontSize: "var(--text-xs)", color: "var(--color-neutral-500)", fontWeight: 600, marginBottom: 2 }}>
                            {row.label}
                          </div>
                          <div style={{ fontSize: "var(--text-sm)", color: "var(--color-neutral-900)", fontWeight: 600 }}>
                            {row.value}
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
                <button type="button" onClick={openApplyModal} className="btn btn-primary" style={{ width: "100%", marginTop: 22 }}>
                  Apply now
                </button>
              </div>
            </aside>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="apply-opportunity-title"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: "var(--z-modal)" as any,
            background: "var(--color-overlay)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsModalOpen(false);
          }}
        >
          <div
            style={{
              background: "var(--color-surface)",
              borderRadius: "var(--radius-xl)",
              boxShadow: "var(--shadow-2xl)",
              width: "100%",
              maxWidth: 560,
              maxHeight: "90vh",
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div style={{ padding: "20px 24px", borderBottom: "1px solid var(--border-subtle)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <h2 id="apply-opportunity-title" style={{ fontSize: "var(--text-xl)", fontWeight: 800, color: "var(--color-neutral-950)", margin: 0 }}>
                  {isJob ? "Apply for this role" : "Apply for internship"}
                </h2>
                <p style={{ fontSize: "var(--text-sm)", color: "var(--color-neutral-500)", margin: "4px 0 0" }}>
                  {item.title} at {item.company}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close application modal"
                onClick={() => setIsModalOpen(false)}
                style={{ background: "var(--color-neutral-100)", border: "none", borderRadius: "var(--radius-full)", width: 34, height: 34, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "var(--color-neutral-700)" }}
              >
                <X size={16} />
              </button>
            </div>

            <div style={{ padding: "24px", overflowY: "auto", display: "flex", flexDirection: "column", gap: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 14px", background: "var(--color-brand-50)", borderRadius: "var(--radius-md)", border: "1px solid var(--color-brand-200)" }}>
                <CheckCircle size={16} color="var(--color-brand-700)" />
                <span style={{ fontSize: "var(--text-sm)", color: "var(--color-brand-900)", fontWeight: 600 }}>
                  Your profile and resume will be attached automatically
                </span>
              </div>

              <div>
                <label htmlFor="opportunity-cover-letter" style={{ display: "block", fontSize: "var(--text-sm)", fontWeight: 700, color: "var(--color-neutral-900)", marginBottom: 6 }}>
                  Cover Letter <span style={{ color: "var(--color-error-600)" }}>*</span>
                </label>
                <p style={{ fontSize: "var(--text-xs)", color: "var(--color-neutral-500)", marginBottom: 8 }}>
                  Why should you be selected for this role?
                </p>
                <textarea
                  id="opportunity-cover-letter"
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  rows={5}
                  placeholder="Highlight relevant skills, projects, and experience…"
                  className="input"
                  style={{ resize: "vertical", minHeight: 120, lineHeight: 1.6 }}
                />
              </div>

              <div>
                <div style={{ fontSize: "var(--text-sm)", fontWeight: 700, color: "var(--color-neutral-900)", marginBottom: 10 }}>
                  Your Availability <span style={{ color: "var(--color-error-600)" }}>*</span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {AVAILABILITY_OPTIONS.map((option) => (
                    <label
                      key={option}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        cursor: "pointer",
                        padding: "10px 14px",
                        borderRadius: "var(--radius-md)",
                        border: `1px solid ${availability === option ? "var(--color-brand-700)" : "var(--border-default)"}`,
                        background: availability === option ? "var(--color-brand-50)" : "var(--color-surface)",
                      }}
                    >
                      <input
                        type="radio"
                        name="availability"
                        value={option}
                        checked={availability === option}
                        onChange={(e) => setAvailability(e.target.value)}
                        style={{ accentColor: "var(--color-brand-700)", width: 16, height: 16 }}
                      />
                      <span style={{ fontSize: "var(--text-sm)", color: "var(--color-neutral-800)", fontWeight: availability === option ? 600 : 400 }}>
                        {option}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div style={{ padding: "16px 24px", borderTop: "1px solid var(--border-subtle)", display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-outline">
                Cancel
              </button>
              <button type="button" onClick={handleSubmit} disabled={submitting} className="btn btn-primary">
                {submitting ? "Submitting…" : "Submit Application"}
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />

      <style>{`
        @media (max-width: 900px) {
          .detail-grid { grid-template-columns: minmax(0, 1fr) !important; }
        }
      `}</style>
    </>
  );
}
