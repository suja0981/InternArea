import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import axios from "axios";
import Head from "next/head";
import {
  Search,
  MapPin,
  ArrowRight,
  Briefcase,
  ChevronRight,
  Code2,
  Palette,
  BarChart2,
  Megaphone,
  IndianRupee,
  Grid3x3,
} from "lucide-react";
import Navbar from "@/component/Navbar";
import Footer from "@/component/Footer";
import JobCard, { JobCardProps } from "@/component/JobCard";

const CATEGORY_CONFIG = [
  { label: "Engineering",  icon: <Code2 size={18} />,       key: "Engineering" },
  { label: "Design",       icon: <Palette size={18} />,     key: "Design" },
  { label: "Data Science", icon: <BarChart2 size={18} />,   key: "Data Science" },
  { label: "Marketing",    icon: <Megaphone size={18} />,   key: "Marketing" },
  { label: "Finance",      icon: <IndianRupee size={18} />, key: "Finance" },
  { label: "All Roles",    icon: <Grid3x3 size={18} />,     key: "" },
];

export default function HomePage() {
  const router = useRouter();
  const [internships, setInternships] = useState<any[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);
  const [loadingListings, setLoadingListings] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchLocation, setSearchLocation] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [internshipRes, jobRes] = await Promise.all([
          axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/internship`),
          axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/job`),
        ]);
        setInternships(Array.isArray(internshipRes.data) ? internshipRes.data : []);
        setJobs(Array.isArray(jobRes.data) ? jobRes.data : []);
      } catch (err) {
        console.error("Homepage data fetch error:", err);
      } finally {
        setLoadingListings(false);
      }
    };
    fetchData();
  }, []);

  const allListings: JobCardProps[] = [
    ...internships.map((i: any) => ({
      _id: i._id,
      title: i.title,
      company: i.company,
      location: i.location,
      workMode: i.workMode,
      jobType: "Internship" as const,
      duration: i.duration,
      stipend: i.stipend,
      category: i.category,
      aboutJob: i.aboutInternship,
    })),
    ...jobs.map((j: any) => ({
      _id: j._id,
      title: j.title,
      company: j.company,
      location: j.location,
      workMode: j.workMode,
      jobType: "Full-time",
      ctc: j.CTC,
      category: j.category,
      aboutJob: j.aboutJob,
    })),
  ];

  const filteredByCategory = selectedCategory
    ? allListings.filter((l) => (l.category || "").toLowerCase().includes(selectedCategory.toLowerCase()))
    : allListings;

  const latestOpportunities = allListings.slice(0, 4);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set("q", searchQuery.trim());
    if (searchLocation.trim()) params.set("location", searchLocation.trim());
    router.push(`/job?${params.toString()}`);
  };

  return (
    <>
      <Head>
        <title>InternArea: Find the Right Job and Build Your Career</title>
        <meta
          name="description"
          content="Browse verified jobs and internships. Apply in one click and track your applications."
        />
      </Head>

      <Navbar />

      <main style={{ background: "var(--color-background)" }}>
        {/* ─── HERO ────────────────────────────────────────────────── */}
        <section style={{ padding: "56px 0 64px" }}>
          <div className="page-container">
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "minmax(0, 1.15fr) minmax(0, 0.85fr)",
                gap: 48,
                alignItems: "center",
              }}
              className="hero-grid"
            >
              <div style={{ minWidth: 0 }}>
                <h1 className="heading-hero" style={{ marginBottom: 16 }}>
                  Find the right job. Build your career.
                </h1>

                <p
                  style={{
                    fontSize: "var(--text-lg)",
                    color: "var(--color-neutral-600)",
                    lineHeight: 1.55,
                    marginBottom: 28,
                    maxWidth: 460,
                  }}
                >
                  Browse verified jobs and internships. Apply once and track every stage.
                </p>

                <form
                  onSubmit={handleSearch}
                  className="hero-search-form"
                  style={{
                    display: "flex",
                    alignItems: "stretch",
                    background: "var(--color-surface)",
                    border: "1px solid var(--border-strong)",
                    borderRadius: "var(--radius-lg)",
                    overflow: "hidden",
                    marginBottom: 18,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      flex: 1,
                      padding: "10px 16px",
                      gap: 10,
                      borderRight: "1px solid var(--border-subtle)",
                    }}
                  >
                    <Search size={17} color="var(--color-neutral-400)" style={{ flexShrink: 0 }} />
                    <label htmlFor="hero-search-q" className="sr-only">Job title, skills or company</label>
                    <input
                      id="hero-search-q"
                      ref={searchRef}
                      type="text"
                      placeholder="Role, skills, or company"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      style={{
                        border: "none",
                        outline: "none",
                        fontSize: "var(--text-sm)",
                        color: "var(--color-neutral-950)",
                        background: "transparent",
                        width: "100%",
                        minHeight: 36,
                      }}
                    />
                  </div>
                  <div
                    className="hero-search-loc"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      padding: "10px 14px",
                      gap: 8,
                      flex: "0 0 175px",
                    }}
                  >
                    <MapPin size={17} color="var(--color-neutral-400)" style={{ flexShrink: 0 }} />
                    <label htmlFor="hero-search-loc" className="sr-only">Location</label>
                    <input
                      id="hero-search-loc"
                      type="text"
                      placeholder="Location"
                      value={searchLocation}
                      onChange={(e) => setSearchLocation(e.target.value)}
                      style={{
                        border: "none",
                        outline: "none",
                        fontSize: "var(--text-sm)",
                        color: "var(--color-neutral-950)",
                        background: "transparent",
                        width: "100%",
                        minHeight: 36,
                      }}
                    />
                  </div>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    style={{ margin: 6, borderRadius: "var(--radius-md)", padding: "0 22px", flexShrink: 0 }}
                  >
                    Search jobs
                  </button>
                </form>

                <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: "var(--text-xs)", color: "var(--color-neutral-500)", fontWeight: 600 }}>
                    Popular:
                  </span>
                  {["Software Engineer", "Product Manager", "Data Analyst", "UI/UX Designer"].map((tag) => (
                    <Link
                      key={tag}
                      href={`/job?q=${encodeURIComponent(tag)}`}
                      className="tag"
                    >
                      {tag}
                    </Link>
                  ))}
                </div>
              </div>

              <div
                className="hero-right"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <div
                  style={{
                    width: "100%",
                    maxWidth: 400,
                    aspectRatio: "1 / 1",
                    borderRadius: "var(--radius-2xl)",
                    overflow: "hidden",
                    border: "1px solid var(--border-default)",
                    background: "var(--color-surface)",
                  }}
                >
                  <img
                    src="/hero-career.jpg"
                    alt="Candidates reviewing internship and job offers"
                    style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ─── LATEST OPPORTUNITIES ─────────────────────────────────── */}
        <section style={{ padding: "56px 0" }}>
          <div className="page-container">
            <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 24, gap: 16, flexWrap: "wrap" }}>
              <div>
                <h2 className="heading-section" style={{ marginBottom: 4 }}>Latest opportunities</h2>
                <p style={{ fontSize: "var(--text-sm)", color: "var(--color-neutral-500)", margin: 0 }}>
                  {loadingListings
                    ? "Loading active listings…"
                    : `${allListings.length} open jobs and internships`}
                </p>
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <Link href="/internship" className="btn btn-outline btn-sm">
                  Internships
                </Link>
                <Link href="/job" className="btn btn-secondary btn-sm">
                  View all jobs <ArrowRight size={14} />
                </Link>
              </div>
            </div>

            {loadingListings ? (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 20 }} className="card-grid-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="skeleton" style={{ height: 220, borderRadius: "var(--radius-lg)" }} />
                ))}
              </div>
            ) : latestOpportunities.length > 0 ? (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 20 }} className="card-grid-4">
                {latestOpportunities.map((job) => (
                  <JobCard key={job._id} {...job} />
                ))}
              </div>
            ) : (
              <div className="card-flat" style={{ padding: "40px 24px", textAlign: "center" }}>
                <Briefcase size={34} color="var(--color-neutral-400)" style={{ margin: "0 auto 10px" }} />
                <p style={{ fontSize: "var(--text-sm)", color: "var(--color-neutral-600)", margin: 0 }}>
                  No live listings returned yet. Check the backend connection or browse all pages.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* ─── BROWSE BY CATEGORY ───────────────────────────────────── */}
        <section style={{ padding: "60px 0", background: "var(--color-surface)", borderTop: "1px solid var(--border-subtle)", borderBottom: "1px solid var(--border-subtle)" }}>
          <div className="page-container">
            <div style={{ marginBottom: 22 }}>
              <h2 className="heading-section" style={{ marginBottom: 4 }}>Browse by category</h2>
              <p style={{ fontSize: "var(--text-sm)", color: "var(--color-neutral-500)", margin: 0 }}>
                Filter openings by discipline.
              </p>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 32 }}>
              {CATEGORY_CONFIG.map((cat) => {
                const active = selectedCategory === cat.key;
                const count =
                  cat.key === ""
                    ? allListings.length
                    : allListings.filter((l) =>
                        (l.category || "").toLowerCase().includes(cat.key.toLowerCase())
                      ).length;

                return (
                  <button
                    type="button"
                    key={cat.key || "all"}
                    aria-pressed={active}
                    onClick={() => setSelectedCategory(cat.key)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      padding: "10px 18px",
                      minHeight: 48,
                      borderRadius: "var(--radius-md)",
                      border: active ? "1px solid var(--color-brand-700)" : "1px solid var(--border-default)",
                      background: active ? "var(--color-brand-700)" : "var(--color-surface)",
                      color: active ? "var(--color-on-primary)" : "var(--color-neutral-800)",
                      cursor: "pointer",
                    }}
                  >
                    <span style={{ color: active ? "var(--color-on-primary)" : "var(--color-brand-700)" }}>{cat.icon}</span>
                    <div style={{ textAlign: "left" }}>
                      <div style={{ fontSize: "var(--text-sm)", fontWeight: 700, lineHeight: 1.2 }}>{cat.label}</div>
                      <div className="tabular-nums" style={{ fontSize: "var(--text-xs)", opacity: 0.8 }}>
                        {count} listings
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {filteredByCategory.length > 0 ? (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))", gap: 20 }}>
                {filteredByCategory.slice(0, 6).map((job) => (
                  <JobCard key={job._id} {...job} />
                ))}
              </div>
            ) : (
              <div className="card-flat" style={{ textAlign: "center", padding: "48px 20px", color: "var(--color-neutral-500)" }}>
                <Briefcase size={36} style={{ margin: "0 auto 12px", color: "var(--color-neutral-400)" }} />
                <p style={{ margin: 0, fontWeight: 600 }}>No listings found in this category yet.</p>
              </div>
            )}

            {filteredByCategory.length > 6 && (
              <div style={{ textAlign: "center", marginTop: 28 }}>
                <Link href={`/job?category=${encodeURIComponent(selectedCategory)}`} className="btn btn-secondary">
                  View all {filteredByCategory.length} listings <ChevronRight size={15} />
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* ─── FOR EMPLOYERS ────────────────────────────────────────── */}
        <section style={{ padding: "56px 0" }}>
          <div className="page-container">
            <div
              className="employer-banner"
              style={{
                borderRadius: "var(--radius-2xl)",
                background: "var(--color-neutral-950)",
                padding: "44px 40px",
                display: "grid",
                gridTemplateColumns: "minmax(0, 1fr) auto",
                gap: 28,
                alignItems: "center",
              }}
            >
              <div>
                <h2 style={{ fontSize: "clamp(1.5rem, 2.5vw, 2rem)", fontWeight: 800, color: "var(--color-on-dark)", lineHeight: 1.2, marginBottom: 10 }}>
                  Hiring for your team?
                </h2>
                <p style={{ fontSize: "var(--text-sm)", color: "var(--color-on-dark-muted)", lineHeight: 1.65, maxWidth: 440, margin: 0 }}>
                  Publish full-time roles or student internships and review incoming applications from one dashboard.
                </p>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 12, alignItems: "flex-start" }}>
                <Link href="/postjob" className="btn btn-primary">
                  Post a job <ArrowRight size={15} />
                </Link>
                <Link href="/adminlogin" style={{ fontSize: "var(--text-xs)", color: "var(--color-on-dark-muted)", fontWeight: 600 }}>
                  Employer login
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ─── LIVE LISTING TOTALS ──────────────────────────────────── */}
        <section style={{ padding: "36px 0", background: "var(--color-surface)", borderTop: "1px solid var(--border-subtle)" }}>
          <div className="page-container">
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }} className="stats-grid">
              {[
                { label: "Full-time jobs live", value: jobs.length },
                { label: "Internships live", value: internships.length },
                { label: "Total open roles", value: jobs.length + internships.length },
              ].map((stat, i) => (
                <div
                  key={stat.label}
                  style={{
                    textAlign: "center",
                    padding: "20px 16px",
                    borderRight: i < 2 ? "1px solid var(--border-subtle)" : "none",
                  }}
                >
                  <div className="tabular-nums" style={{ fontSize: "clamp(1.75rem, 3vw, 2.25rem)", fontWeight: 800, color: "var(--color-neutral-950)", lineHeight: 1.1, marginBottom: 6 }}>
                    {loadingListings ? "…" : stat.value}
                  </div>
                  <div style={{ fontSize: "var(--text-sm)", color: "var(--color-neutral-500)", fontWeight: 500 }}>
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />

      <style>{`
        @media (max-width: 960px) {
          .hero-grid { grid-template-columns: minmax(0, 1fr) !important; gap: 32px !important; }
          .card-grid-4 { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
          .employer-banner { grid-template-columns: minmax(0, 1fr) !important; padding: 32px 24px !important; }
        }
        @media (max-width: 640px) {
          .hero-search-form { flex-direction: column; }
          .hero-search-form > div { border-right: none !important; border-bottom: 1px solid var(--border-subtle); flex: 1 1 auto !important; }
          .hero-search-form > button { margin: 8px !important; }
          .card-grid-4 { grid-template-columns: minmax(0, 1fr) !important; }
          .stats-grid { grid-template-columns: minmax(0, 1fr) !important; }
        }
      `}</style>
    </>
  );
}
