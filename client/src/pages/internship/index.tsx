import axios from "axios";
import { Filter, X, MapPin, Search, SlidersHorizontal, Briefcase, ChevronRight } from "lucide-react";
import Link from "next/link";
import Head from "next/head";
import { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import Navbar from "@/component/Navbar";
import Footer from "@/component/Footer";
import JobCard, { JobCardProps } from "@/component/JobCard";

const DURATION_OPTS = ["1-2 Months", "3 Months", "6 Months", "1 Year"];
const LOCATIONS = ["Bangalore", "Mumbai", "Delhi", "Hyderabad", "Remote"];
const CATEGORIES = ["Engineering", "Design", "Data Science", "Marketing", "Finance", "Management"];

interface Filters {
  category: string;
  location: string;
  duration: string;
  workFromHome: boolean;
}

const defaultFilters: Filters = { category: "", location: "", duration: "", workFromHome: false };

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

export default function InternshipsPage() {
  const router = useRouter();
  const [allInternships, setAllInternships] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [filters, setFilters] = useState<Filters>(defaultFilters);
  const [searchQuery, setSearchQuery] = useState("");
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeFilters, setActiveFilters] = useState<string[]>([]);

  useEffect(() => {
    if (!router.isReady) return;
    const { q, location, category } = router.query;
    if (typeof q === "string") setSearchQuery(q);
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
    const fetchInternships = async () => {
      try {
        const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/internship`);
        const rows = Array.isArray(res.data) ? res.data : [];
        setAllInternships(rows);
        setFiltered(rows);
      } catch (err) {
        console.error("Error fetching internships:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchInternships();
  }, []);

  useEffect(() => {
    const q = searchQuery.toLowerCase();
    const result = allInternships.filter((item: any) => {
      const matchSearch =
        !q ||
        (item.title || "").toLowerCase().includes(q) ||
        (item.company || "").toLowerCase().includes(q) ||
        (item.category || "").toLowerCase().includes(q);
      const matchCat =
        !filters.category ||
        (item.category || "").toLowerCase().includes(filters.category.toLowerCase());
      const matchLoc =
        !filters.location ||
        (item.location || "").toLowerCase().includes(filters.location.toLowerCase());
      const matchDur = !filters.duration || (item.duration || "").includes(filters.duration);
      const matchWFH =
        !filters.workFromHome ||
        (item.workMode || item.location || "").toLowerCase().includes("remote");
      return matchSearch && matchCat && matchLoc && matchDur && matchWFH;
    });
    setFiltered(result);

    const chips: string[] = [];
    if (filters.category) chips.push(filters.category);
    if (filters.location) chips.push(filters.location);
    if (filters.duration) chips.push(filters.duration);
    if (filters.workFromHome) chips.push("Remote");
    setActiveFilters(chips);
  }, [filters, allInternships, searchQuery]);

  const clearFilters = () => {
    setFilters(defaultFilters);
    setSearchQuery("");
  };

  const removeChip = (chip: string) => {
    setFilters((prev) => ({
      ...prev,
      category: prev.category === chip ? "" : prev.category,
      location: prev.location === chip ? "" : prev.location,
      duration: prev.duration === chip ? "" : prev.duration,
      workFromHome: chip === "Remote" ? false : prev.workFromHome,
    }));
  };

  const cards: JobCardProps[] = filtered.map((item: any) => ({
    _id: item._id,
    title: item.title,
    company: item.company,
    location: item.location,
    workMode: item.workMode,
    jobType: "Internship" as const,
    duration: item.duration,
    stipend: item.stipend,
    category: item.category,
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
          style={{ fontSize: "var(--text-xs)", color: "var(--color-brand-900)", fontWeight: 600, background: "none", border: "none", cursor: "pointer" }}
        >
          Clear all
        </button>
      </div>

      <FilterSection title="Category">
        {CATEGORIES.map((cat) => (
          <FilterCheckbox
            key={cat}
            id={`${idPrefix}-cat-${cat}`}
            label={cat}
            checked={filters.category === cat}
            onChange={() => setFilters((f) => ({ ...f, category: f.category === cat ? "" : cat }))}
          />
        ))}
      </FilterSection>

      <FilterSection title="Duration">
        {DURATION_OPTS.map((dur) => (
          <FilterCheckbox
            key={dur}
            id={`${idPrefix}-dur-${dur}`}
            label={dur}
            checked={filters.duration === dur}
            onChange={() => setFilters((f) => ({ ...f, duration: f.duration === dur ? "" : dur }))}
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
          label="Remote / Work from home"
          checked={filters.workFromHome}
          onChange={() => setFilters((f) => ({ ...f, workFromHome: !f.workFromHome }))}
        />
      </FilterSection>
    </div>
  );

  return (
    <>
      <Head>
        <title>Browse Internships | InternArea</title>
        <meta name="description" content="Find internships from top companies. Filter by category, location, duration and stipend." />
      </Head>

      <Navbar />

      <div style={{ background: "var(--color-background)", minHeight: "100vh" }}>
        <div style={{ background: "var(--color-surface)", borderBottom: "1px solid var(--border-default)", padding: "32px 0" }}>
          <div className="page-container">
            <h1 className="heading-page" style={{ marginBottom: 6 }}>Browse Internships</h1>
            <p style={{ fontSize: "var(--text-sm)", color: "var(--color-neutral-500)", margin: 0 }}>
              <span className="tabular-nums">{allInternships.length}</span> student and fresher internships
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
                <label htmlFor="intern-search-q" className="sr-only">Search internships</label>
                <input
                  id="intern-search-q"
                  type="text"
                  placeholder="Search by title, skills or company"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{ border: "none", outline: "none", fontSize: "var(--text-sm)", color: "var(--color-neutral-950)", background: "transparent", width: "100%", minHeight: 34 }}
                />
              </div>
              <div style={{ display: "flex", alignItems: "center", padding: "10px 14px", gap: 8, flex: "0 0 185px" }}>
                <MapPin size={16} color="var(--color-neutral-400)" />
                <label htmlFor="intern-search-loc" className="sr-only">Location</label>
                <input
                  id="intern-search-loc"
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
                      onClick={() => removeChip(chip)}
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
            <aside className="desktop-filter-sidebar card-flat" style={{ padding: "20px 20px 24px", position: "sticky", top: 82 }}>
              <FilterPanel idPrefix="desktop" />
            </aside>

            <div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
                <span style={{ fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--color-neutral-600)" }}>
                  <strong className="tabular-nums" style={{ color: "var(--color-neutral-950)" }}>{filtered.length}</strong> internships found
                </span>
              </div>

              {loading ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="skeleton" style={{ height: 84, borderRadius: "var(--radius-lg)" }} />
                  ))}
                </div>
              ) : filtered.length === 0 ? (
                <div className="card-flat" style={{ textAlign: "center", padding: "64px 24px", color: "var(--color-neutral-500)" }}>
                  <Briefcase size={40} style={{ margin: "0 auto 14px", color: "var(--color-neutral-400)" }} />
                  <p style={{ fontSize: "var(--text-md)", fontWeight: 700, color: "var(--color-neutral-900)", marginBottom: 6 }}>
                    No internships found
                  </p>
                  <p style={{ fontSize: "var(--text-sm)", margin: 0 }}>
                    Try adjusting your filters or search terms.
                  </p>
                  <button type="button" onClick={clearFilters} className="btn btn-secondary" style={{ marginTop: 20 }}>
                    Clear all filters
                  </button>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {cards.map((card) => (
                    <JobCard key={card._id} {...card} variant="compact" />
                  ))}
                </div>
              )}

              {filtered.length > 0 && (
                <div style={{ marginTop: 28, textAlign: "center" }}>
                  <Link href="/job" className="btn btn-secondary">
                    Browse Full-time Jobs <ChevronRight size={15} />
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
          aria-label="Internship filters"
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
                Filter Internships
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
