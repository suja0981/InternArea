import React, { useState } from "react";
import { Timer, Send } from "lucide-react";
import { toast } from "react-toastify";
import axios from "axios";
import { useRouter } from "next/router";
import AdminLayout from "@/component/AdminLayout";
import Head from "next/head";

export default function PostInternship() {
  const [formData, setFormData] = useState({
    title: "",
    company: "",
    location: "",
    category: "",
    aboutCompany: "",
    aboutInternship: "",
    whoCanApply: "",
    perks: "",
    numberOfOpening: "",
    stipend: "",
    startDate: "",
    additionalInfo: "",
  });
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const hasEmptyFields = Object.values(formData).some((val) => !val.trim());
    if (hasEmptyFields) {
      toast.error("Please fill in all required details.");
      return;
    }
    try {
      setIsLoading(true);
      const token = typeof window !== "undefined" ? localStorage.getItem("adminToken") : "";
      await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/internship`, formData, {
        headers: { "x-admin-token": token || "" },
      });
      toast.success("Internship opportunity posted successfully!");
      router.push("/adminpanel");
    } catch (error) {
      console.error(error);
      toast.error("Failed to post internship.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>Post Internship | Admin</title>
      </Head>

      <AdminLayout
        title="Post an Internship"
        subtitle="Publish a verified student or graduate internship opportunity."
      >
        <div className="card" style={{ maxWidth: 860, padding: "32px" }}>
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            <div>
              <h2 style={{ fontSize: "var(--text-sm)", fontWeight: 700, color: "var(--color-brand-900)", marginBottom: 14, display: "flex", alignItems: "center", gap: 8 }}>
                <Send size={16} /> Basic internship information
              </h2>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }} className="form-grid">
                <div>
                  <label htmlFor="intern-title" style={{ display: "block", fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--color-neutral-700)", marginBottom: 6 }}>Internship Title *</label>
                  <input id="intern-title" required type="text" name="title" value={formData.title} onChange={handleChange} className="input" placeholder="e.g. Data Science Intern" />
                </div>
                <div>
                  <label htmlFor="intern-company" style={{ display: "block", fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--color-neutral-700)", marginBottom: 6 }}>Hiring Company *</label>
                  <input id="intern-company" required type="text" name="company" value={formData.company} onChange={handleChange} className="input" placeholder="e.g. Adobe, Microsoft" />
                </div>
                <div>
                  <label htmlFor="intern-location" style={{ display: "block", fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--color-neutral-700)", marginBottom: 6 }}>Location / Mode *</label>
                  <input id="intern-location" required type="text" name="location" value={formData.location} onChange={handleChange} className="input" placeholder="e.g. Remote / Mumbai" />
                </div>
                <div>
                  <label htmlFor="intern-category" style={{ display: "block", fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--color-neutral-700)", marginBottom: 6 }}>Domain Category *</label>
                  <input id="intern-category" required type="text" name="category" value={formData.category} onChange={handleChange} className="input" placeholder="e.g. Web Development, Design, AI" />
                </div>
              </div>
            </div>

            <div style={{ borderTop: "1px solid var(--border-subtle)", paddingTop: 20 }}>
              <h2 style={{ fontSize: "var(--text-sm)", fontWeight: 700, color: "var(--color-brand-900)", marginBottom: 14, display: "flex", alignItems: "center", gap: 8 }}>
                <Timer size={16} /> Stipend, openings &amp; timing
              </h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 18 }} className="form-grid-3">
                <div>
                  <label htmlFor="intern-stipend" style={{ display: "block", fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--color-neutral-700)", marginBottom: 6 }}>Monthly Stipend *</label>
                  <input id="intern-stipend" required type="text" name="stipend" value={formData.stipend} onChange={handleChange} className="input" placeholder="e.g. ₹25,000 / month" />
                </div>
                <div>
                  <label htmlFor="intern-start" style={{ display: "block", fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--color-neutral-700)", marginBottom: 6 }}>Start Date *</label>
                  <input id="intern-start" required type="text" name="startDate" value={formData.startDate} onChange={handleChange} className="input" placeholder="e.g. Immediate / Next Week" />
                </div>
                <div>
                  <label htmlFor="intern-openings" style={{ display: "block", fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--color-neutral-700)", marginBottom: 6 }}>Number of Openings *</label>
                  <input id="intern-openings" required type="text" name="numberOfOpening" value={formData.numberOfOpening} onChange={handleChange} className="input" placeholder="e.g. 3" />
                </div>
              </div>
            </div>

            <div style={{ borderTop: "1px solid var(--border-subtle)", paddingTop: 20 }}>
              <h2 style={{ fontSize: "var(--text-sm)", fontWeight: 700, color: "var(--color-brand-900)", marginBottom: 14 }}>
                Opportunity details
              </h2>
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div>
                  <label htmlFor="intern-about-co" style={{ display: "block", fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--color-neutral-700)", marginBottom: 6 }}>About Company *</label>
                  <textarea id="intern-about-co" required rows={3} name="aboutCompany" value={formData.aboutCompany} onChange={handleChange} className="input" placeholder="Overview of company and engineering culture…" />
                </div>
                <div>
                  <label htmlFor="intern-about" style={{ display: "block", fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--color-neutral-700)", marginBottom: 6 }}>About Internship / Day-to-Day *</label>
                  <textarea id="intern-about" required rows={3} name="aboutInternship" value={formData.aboutInternship} onChange={handleChange} className="input" placeholder="What the intern will learn and build…" />
                </div>
                <div>
                  <label htmlFor="intern-who" style={{ display: "block", fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--color-neutral-700)", marginBottom: 6 }}>Who Can Apply *</label>
                  <textarea id="intern-who" required rows={2} name="whoCanApply" value={formData.whoCanApply} onChange={handleChange} className="input" placeholder="Eligible degrees, graduation years, required skills…" />
                </div>
                <div>
                  <label htmlFor="intern-perks" style={{ display: "block", fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--color-neutral-700)", marginBottom: 6 }}>Perks &amp; Certificate *</label>
                  <textarea id="intern-perks" required rows={2} name="perks" value={formData.perks} onChange={handleChange} className="input" placeholder="Certificate of completion, Letter of recommendation, Pre-placement offer…" />
                </div>
                <div>
                  <label htmlFor="intern-info" style={{ display: "block", fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--color-neutral-700)", marginBottom: 6 }}>Additional Information *</label>
                  <textarea id="intern-info" required rows={2} name="additionalInfo" value={formData.additionalInfo} onChange={handleChange} className="input" placeholder="Working hours, flexible timing note, etc." />
                </div>
              </div>
            </div>

            <div style={{ borderTop: "1px solid var(--border-subtle)", paddingTop: 22 }}>
              <button type="submit" disabled={isLoading} className="btn btn-primary btn-lg" style={{ width: "100%" }}>
                {isLoading ? "Publishing internship…" : "Publish internship opportunity"}
              </button>
            </div>
          </form>
        </div>
      </AdminLayout>

      <style>{`
        @media (max-width: 768px) {
          .form-grid, .form-grid-3 { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </>
  );
}
