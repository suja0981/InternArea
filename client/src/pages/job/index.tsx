import axios from "axios";
import { Filter, X, MapPin, Search, SlidersHorizontal, ChevronRight } from "lucide-react";
import Link from "next/link";
import Head from "next/head";
import { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import Navbar from "@/component/Navbar";
import Footer from "@/component/Footer";
import JobCard, { JobCardProps } from "@/component/JobCard";

const JOB_TYPES = ["Full-time", "Internship", "Part-time", "Contract", "Freelance"];
const EXPERIENCE_OPTS = ["0-1 Year", "1-3 Years", "3-5 Years", "5+ Years"];
const LOCATIONS = ["Bangalore", "Mumbai", "Delhi", "Hyderabad", "Remote"];

interface Filters {
  category: string;
  location: string;
  jobType: string;
  experience: string;
  workFromHome: boolean;
}

const defaultFilters: Filters = {
  category: "",
  location: "",
  jobType: "",
  experience: "",
  workFromHome: false,
};

function FilterSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 22 }}>
      <div
        style={{
          fontSize: "var(--text-xs)",
          fontWeight: 700,
          color: "var(--color-neutral-700)",
          marginBottom: 8,
        }}
      >
        {title}
      </div>
      {children}
    </div>
  );
}

function FilterCheckbox({
  id,
  label,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label
      htmlFor={id}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        cursor: "pointer",
        padding: "6px 0",
        minHeight: 36,
      }}
    >
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={onChange}
        style={{
          width: 17,
          height: 17,
          accentColor: "var(--color-brand-700)",
          cursor: "pointer",
          flexShrink: 0,
        }}
      />
      <span style={{ fontSize: "var(--text-sm)", color: "var(--color-neutral-800)", fontWeight: checked ? 600 : 400 }}>
        {label}
      </span>
    </label>
  );
}

export default function JobsPage() {
  const router = useRouter();
  const [allJobs, setAllJobs] = useState<any[]>([]);
  const [filteredJobs, setFilteredJobs] = useState<any[]>([]);
  const [filters, setFilters] = useState<Filters>(defaultFilters);
  const [searchQuery, setSearchQuery] = useState("");
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeFilters, setActiveFilters] = useState<string[]>([]);

  useEffect(() => {
    if (!router.isReady) return;
    const { q, location, category, company } = router.query;
    const initialQuery =
      typeof q === "string" ? q : typeof company === "string" ? company : "";
    if (initialQuery) setSearchQuery(initialQuery);
    setFilters((prev) => ({
      ...prev,
      location: typeof location === "string" ? location : prev.location,
      category: typeof category === "string" ? category : prev.category,
    }));
  }, [router.isReady, router.query]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsMobileFilterOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/job`);
        const rows = Array.isArray(res.data) ? res.data : [];
        setAllJobs(rows);
        setFilteredJobs(rows);
      } catch (err) {
        console.error("Error fetching jobs:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchJobs();
  }, []);

  useEffect(() => {
    const q = searchQuery.toLowerCase();
    const filtered = allJobs.filter((job: any) => {
      const matchSearch =
        !q ||
        (job.title || "").toLowerCase().includes(q) ||
        (job.company || "").toLowerCase().includes(q) ||
        (job.category || "").toLowerCase().includes(q);
      const matchCat =
        !filters.category ||
        (job.category || "").toLowerCase().includes(filters.category.toLowerCase());
      const matchLoc =
        !filters.location ||
        (job.location || "").toLowerCase().includes(filters.location.toLowerCase());
      const matchType = !filters.jobType || (job.jobType || "Full-time") === filters.jobType;
      const matchExp = !filters.experience || (job.Experience || "").includes(filters.experience);
      const matchWFH =
        !filters.workFromHome ||
        (job.workMode || job.location || "").toLowerCase().includes("remote");
      return matchSearch && matchCat && matchLoc && matchType && matchExp && matchWFH;
    });
    setFilteredJobs(filtered);

    const chips: string[] = [];
    if (filters.category) chips.push(filters.category);
    if (filters.location) chips.push(filters.location);
    if (filters.jobType) chips.push(filters.jobType);
    if (filters.experience) chips.push(filters.experience);
    if (filters.workFromHome) chips.push("Remote");
    setActiveFilters(chips);
  }, [filters, allJobs, searchQuery]);

  const clearFilters = () => {
    setFilters(defaultFilters);
    setSearchQuery("");
  };

  const removeActiveFilter = (chip: string) => {
    setFilters((prev) => ({
      ...prev,
      category: prev.category === chip ? "" : prev.category,
      location: prev.location === chip ? "" : prev.location,
      jobType: prev.jobType === chip ? "" : prev.jobType,
      experience: prev.experience === chip ? "" : prev.experience,
      workFromHome: chip === "Remote" ? false : prev.workFromHome,
    }));
  };

  const jobCards: JobCardProps[] = filteredJobs.map((job: any) => ({
    _id: job._id,
    title: job.title,
    company: job.company,
    location: job.location,
    workMode: job.workMode,
    jobType: "Full-time",
    ctc: job.CTC,
    category: job.category,
    variant: "compact" as const,
  }));

  const FilterPanel = ({ idPrefix }: { idPrefix: string }) => (
    <div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 18,
          paddingBottom: 14,
          borderBottom: "1px solid var(--border-subtle)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <SlidersHorizontal size={16} color="var(--color-brand-700)" />
          <span style={{ fontWeight: 700, fontSize: "var(--text-sm)", color: "var(--color-neutral-950)" }}>
            Filters
          </span>
        </div>
        <button
          type="button"
          onClick={clearFilters}
          style={{
            fontSize: "var(--text-xs)",
            color: "var(--color-brand-900)",
            fontWeight: 600,
            background: "none",
            border: "none",
            cursor: "pointer",
          }}
        >
          Clear all
        </button>
      </div>

      <FilterSection title="Job type">
        {JOB_TYPES.map((type) => (
          <FilterCheckbox
            key={type}
            id={`${idPrefix}-type-${type}`}
            label={type}
            checked={filters.jobType === type}
            onChange={() => setFilters((f) => ({ ...f, jobType: f.jobType === type ? "" : type }))}
          />
        ))}
      </FilterSection>

      <FilterSection title="Experience">
        {EXPERIENCE_OPTS.map((exp) => (
          <FilterCheckbox
            key={exp}
            id={`${idPrefix}-exp-${exp}`}
            label={exp}
            checked={filters.experience === exp}
            onChange={() => setFilters((f) => ({ ...f, experience: f.experience === exp ? "" : exp }))}
          />
        ))}
      </FilterSection>

      <FilterSection title="Location">
        {LOCATIONS.map((loc) => (
          <FilterCheckbox
            key={loc}
            id={`${idPrefix}-loc-${loc}`}
            label={loc}
            checked={filters.location === loc}
            onChange={() => setFilters((f) => ({ ...f, location: f.location === loc ? "" : loc }))}
          />
        ))}
        <div style={{ marginTop: 8, position: "relative" }}>
          <MapPin size={14} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "var(--color-neutral-400)" }} />
          <label htmlFor={`${idPrefix}-custom-loc`} className="sr-only">Other location</label>
          <input
            id={`${idPrefix}-custom-loc`}
            type="text"
            placeholder="Other location…"
            value={LOCATIONS.includes(filters.location) ? "" : filters.location}
            onChange={(e) => setFilters((f) => ({ ...f, location: e.target.value }))}
            className="input input-sm"
            style={{ paddingLeft: 30 }}
          />
        </div>
      </FilterSection>

      <FilterSection title="Work mode">
        <FilterCheckbox
          id={`${idPrefix}-wfh`}
          label="Remote"
          checked={filters.workFromHome}
          onChange={() => setFilters((f) => ({ ...f, workFromHome: !f.workFromHome }))}
        />
      </FilterSection>

      <FilterSection title="Category">
        <label htmlFor={`${idPrefix}-cat`} className="sr-only">Category</label>
        <input
          id={`${idPrefix}-cat`}
          type="text"
          placeholder="e.g. Engineering"
          value={filters.category}
          onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value }))}
          className="input input-sm"
        />
      </FilterSection>
    </div>
  );

  return (
    <>
      <Head>
        <title>Browse Jobs | InternArea</title>
        <meta
          name="description"
          content="Browse verified job listings. Filter by job type, location, experience and category."
        />
      </Head>

      <Navbar />

      <div style={{ background: "var(--color-background)", minHeight: "100vh" }}>
        <div style={{ background: "var(--color-surface)", borderBottom: "1px solid var(--border-default)", padding: "32px 0" }}>
          <div className="page-container">
            <h1 className="heading-page" style={{ marginBottom: 6 }}>Browse Jobs</h1>
            <p style={{ fontSize: "var(--text-sm)", color: "var(--color-neutral-500)", margin: 0 }}>
              <span className="tabular-nums">{allJobs.length}</span> full-time and flexible roles
            </p>

            <div
              className="listing-search-bar"
              style={{
                display: "flex",
                marginTop: 20,
                background: "var(--color-surface)",
                border: "1px solid var(--border-strong)",
                borderRadius: "var(--radius-md)",
                overflow: "hidden",
                maxWidth: 720,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", flex: 1, padding: "10px 14px", gap: 8, borderRight: "1px solid var(--border-subtle)" }}>
                <Search size={16} color="var(--color-neutral-400)" />
                <label htmlFor="jobs-search-q" className="sr-only">Search jobs</label>
                <input
                  id="jobs-search-q"
                  type="text"
                  placeholder="Search by title, skills or company"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{ border: "none", outline: "none", fontSize: "var(--text-sm)", color: "var(--color-neutral-950)", background: "transparent", width: "100%", minHeight: 34 }}
                />
              </div>
              <div style={{ display: "flex", alignItems: "center", padding: "10px 14px", gap: 8, flex: "0 0 185px" }}>
                <MapPin size={16} color="var(--color-neutral-400)" />
                <label htmlFor="jobs-search-loc" className="sr-only">Location</label>
                <input
                  id="jobs-search-loc"
                  type="text"
                  placeholder="Location"
                  value={filters.location}
                  onChange={(e) => setFilters((f) => ({ ...f, location: e.target.value }))}
                  style={{ border: "none", outline: "none", fontSize: "var(--text-sm)", color: "var(--color-neutral-950)", background: "transparent", width: "100%", minHeight: 34 }}
                />
              </div>
            </div>

            {activeFilters.length > 0 && (
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 14, alignItems: "center" }}>
                <span style={{ fontSize: "var(--text-xs)", color: "var(--color-neutral-500)", fontWeight: 600 }}>Active:</span>
                {activeFilters.map((chip) => (
                  <span
                    key={chip}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      padding: "4px 10px",
                      background: "var(--color-brand-50)",
                      color: "var(--color-brand-900)",
                      borderRadius: "var(--radius-full)",
                      fontSize: "var(--text-xs)",
                      fontWeight: 600,
                      border: "1px solid var(--color-brand-200)",
                    }}
                  >
                    {chip}
                    <button
                      type="button"
                      aria-label={`Remove ${chip} filter`}
                      onClick={() => removeActiveFilter(chip)}
                      style={{ background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", color: "var(--color-brand-700)", padding: 2 }}
                    >
                      <X size={12} />
                    </button>
                  </span>
                ))}
                <button
                  type="button"
                  onClick={clearFilters}
                  style={{ fontSize: "var(--text-xs)", color: "var(--color-neutral-600)", background: "none", border: "none", cursor: "pointer", fontWeight: 600 }}
                >
                  Clear all
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="page-container" style={{ paddingTop: 28, paddingBottom: 64 }}>
          <button
            type="button"
            className="mobile-filter-btn"
            onClick={() => setIsMobileFilterOpen(true)}
            style={{
              display: "none",
              alignItems: "center",
              gap: 8,
              minHeight: 44,
              padding: "10px 16px",
              background: "var(--color-surface)",
              border: "1px solid var(--border-strong)",
              borderRadius: "var(--radius-md)",
              fontSize: "var(--text-sm)",
              fontWeight: 600,
              color: "var(--color-neutral-800)",
              marginBottom: 18,
              cursor: "pointer",
            }}
          >
            <Filter size={16} /> Filters {activeFilters.length > 0 ? `(${activeFilters.length})` : ""}
          </button>

          <div style={{ display: "grid", gridTemplateColumns: "256px minmax(0, 1fr)", gap: 28, alignItems: "start" }} className="listing-grid">
            <aside
              className="desktop-filter-sidebar card-flat"
              style={{ padding: "20px 20px 24px", position: "sticky", top: 82 }}
            >
              <FilterPanel idPrefix="desktop" />
            </aside>

            <div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
                <span style={{ fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--color-neutral-600)" }}>
                  <strong className="tabular-nums" style={{ color: "var(--color-neutral-950)" }}>{filteredJobs.length}</strong> jobs found
                </span>
              </div>

              {loading ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="skeleton" style={{ height: 84, borderRadius: "var(--radius-lg)" }} />
                  ))}
                </div>
              ) : filteredJobs.length === 0 ? (
                <div className="card-flat" style={{ textAlign: "center", padding: "64px 24px", color: "var(--color-neutral-500)" }}>
                  <Search size={40} style={{ margin: "0 auto 14px", color: "var(--color-neutral-400)" }} />
                  <p style={{ fontSize: "var(--text-md)", fontWeight: 700, color: "var(--color-neutral-900)", marginBottom: 6 }}>
                    No jobs found
                  </p>
                  <p style={{ fontSize: "var(--text-sm)", margin: 0 }}>
                    Try different keywords or clear active filters.
                  </p>
                  <button type="button" onClick={clearFilters} className="btn btn-secondary" style={{ marginTop: 20 }}>
                    Clear all filters
                  </button>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {jobCards.map((job) => (
                    <JobCard key={job._id} {...job} variant="compact" />
                  ))}
                </div>
              )}

              {filteredJobs.length > 0 && (
                <div style={{ marginTop: 28, textAlign: "center" }}>
                  <Link href="/internship" className="btn btn-secondary">
                    Explore Internships <ChevronRight size={15} />
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {isMobileFilterOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Job filters"
          style={{ position: "fixed", inset: 0, zIndex: "var(--z-modal)" as any, background: "var(--color-overlay)" }}
          onClick={() => setIsMobileFilterOpen(false)}
        >
          <div
            style={{
              position: "absolute",
              right: 0,
              top: 0,
              bottom: 0,
              width: "min(320px, 90%)",
              background: "var(--color-surface)",
              padding: "24px 20px",
              overflowY: "auto",
              boxShadow: "var(--shadow-2xl)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
              <span style={{ fontWeight: 700, fontSize: "var(--text-md)", color: "var(--color-neutral-950)" }}>
                Filter Jobs
              </span>
              <button
                type="button"
                aria-label="Close filters"
                onClick={() => setIsMobileFilterOpen(false)}
                style={{ background: "var(--color-neutral-100)", border: "none", borderRadius: "var(--radius-full)", width: 34, height: 34, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "var(--color-neutral-700)" }}
              >
                <X size={18} />
              </button>
            </div>
            <FilterPanel idPrefix="mobile" />
          </div>
        </div>
      )}

      <Footer />

      <style>{`
        @media (max-width: 860px) {
          .listing-grid { grid-template-columns: minmax(0, 1fr) !important; }
          .desktop-filter-sidebar { display: none !important; }
          .mobile-filter-btn { display: inline-flex !important; }
        }
        @media (max-width: 600px) {
          .listing-search-bar { flex-direction: column; }
          .listing-search-bar > div { border-right: none !important; border-bottom: 1px solid var(--border-subtle); flex: 1 1 auto !important; }
        }
      `}</style>
    </>
  );
}
