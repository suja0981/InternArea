import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { storage } from "../../firebase/firebase";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { useDispatch, useSelector } from "react-redux";
import { selectuser, selectDbUser, selectAuthReady, setDbUser as setReduxDbUser } from "@/Feature/Userslice";
import {
  Upload,
  Lock,
  Briefcase,
  GraduationCap,
  User as UserIcon,
  Check,
  Printer,
  ArrowLeft,
} from "lucide-react";
import Head from "next/head";
import { useRouter } from "next/router";
import SidebarLayout from "@/component/SidebarLayout";
import Link from "next/link";

export default function ResumeBuilder() {
  const router = useRouter();
  const dispatch = useDispatch();
  const user = useSelector(selectuser);
  const reduxDbUser = useSelector(selectDbUser);
  const authReady = useSelector(selectAuthReady);
  const [dbUser, setDbUser] = useState<any>(reduxDbUser);
  const [loadError, setLoadError] = useState(false);
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    qualifications: "",
    experience: "",
    personalInfo: "",
  });
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string>("");
  const [otp, setOtp] = useState("");
  const [existingResume, setExistingResume] = useState<any>(null);

  useEffect(() => {
    if (!authReady) return;
    if (!user?.uid) {
      router.push("/");
      return;
    }
    let active = true;
    const loadProfileAndResume = async () => {
      try {
        if (reduxDbUser) {
          setDbUser(reduxDbUser);
        } else {
          const userRes = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/users/${user.uid}`);
          if (!active) return;
          setDbUser(userRes.data);
          dispatch(setReduxDbUser(userRes.data));
        }
        try {
          const resumeRes = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/resume/${user.uid}`);
          if (active && resumeRes.data) {
            setExistingResume(resumeRes.data);
            setStep(5);
          }
        } catch (err: any) {
          if (err.response?.status !== 404) console.error("Error fetching resume", err);
        }
      } catch (err) {
        console.error("Error fetching user data", err);
        if (active) setLoadError(true);
      }
    };
    loadProfileAndResume();
    return () => {
      active = false;
    };
  }, [authReady, user?.uid, reduxDbUser, dispatch, router]);

  if (loadError) {
    return (
      <SidebarLayout>
        <div className="portal-content-pad" style={{ minHeight: "85vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div className="card" style={{ maxWidth: 420, padding: "32px", textAlign: "center" }}>
            <h1 style={{ fontSize: "var(--text-lg)", fontWeight: 700, marginBottom: 8 }}>Unable to load profile</h1>
            <p style={{ fontSize: "var(--text-sm)", color: "var(--color-neutral-600)", marginBottom: 20 }}>Please refresh the page or try signing in again.</p>
            <button type="button" onClick={() => router.reload()} className="btn btn-primary">Retry</button>
          </div>
        </div>
      </SidebarLayout>
    );
  }

  if (!dbUser) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--color-background)" }}>
        <div style={{ width: 36, height: 36, border: "3px solid var(--color-brand-200)", borderTopColor: "var(--color-brand-700)", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />
      </div>
    );
  }

  if (dbUser.plan === "Free") {
    return (
      <SidebarLayout>
        <div className="portal-content-pad" style={{ minHeight: "85vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div className="card" style={{ maxWidth: 480, padding: "40px 32px", textAlign: "center" }}>
            <div style={{ width: 64, height: 64, borderRadius: "50%", background: "var(--color-brand-50)", border: "1px solid var(--color-brand-200)", color: "var(--color-brand-700)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
              <Lock size={30} />
            </div>
            <h1 style={{ fontSize: "var(--text-xl)", fontWeight: 800, color: "var(--color-neutral-950)", marginBottom: 8 }}>
              Resume Builder is Locked
            </h1>
            <p style={{ fontSize: "var(--text-sm)", color: "var(--color-neutral-600)", lineHeight: 1.65, marginBottom: 24 }}>
              The ATS Resume Builder is available on Bronze, Silver, and Gold subscription plans.
            </p>
            <Link href="/pricing" className="btn btn-primary" style={{ width: "100%" }}>
              Upgrade plan
            </Link>
          </div>
        </div>
      </SidebarLayout>
    );
  }

  const handleChange = (e: any) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePhotoChange = (e: any) => {
    if (e.target.files[0]) {
      setPhotoFile(e.target.files[0]);
      setPhotoPreview(URL.createObjectURL(e.target.files[0]));
    }
  };

  const handleGenerateOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/resume/send-otp`, { uid: user.uid });
      toast.success(res.data.message);
      setStep(2);
    } catch (error: any) {
      toast.error(error.response?.data?.error || "Failed to send OTP");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyAndPay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp) return toast.error("Enter OTP");
    if (typeof (window as any).Razorpay !== "function") {
      toast.error("Payment gateway failed to load. Please refresh and disable ad blockers.");
      return;
    }

    setIsLoading(true);

    try {
      const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/resume/verify-and-order`, {
        uid: user.uid,
        otp,
      });
      const { order } = res.data;

      let photoUrl = "";
      if (photoFile) {
        toast.info("Uploading photo, please wait…");
        const storageRef = ref(storage, `resumes/${user.uid}/${Date.now()}_${photoFile.name}`);
        await uploadBytes(storageRef, photoFile);
        photoUrl = await getDownloadURL(storageRef);
      }

      const rzpKey = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
      if (!rzpKey) {
        toast.error("Payment key is not configured.");
        return;
      }

      const options = {
        key: rzpKey,
        amount: order.amount,
        currency: order.currency,
        name: "InternArea",
        description: "Professional Resume Generation (₹50)",
        order_id: order.id,
        handler: async function (response: any) {
          if (!response.razorpay_signature) {
            toast.error("Missing payment signature from gateway.");
            return;
          }
          try {
            const verifyRes = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/resume/verify-payment`, {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              uid: user.uid,
              resumeData: { ...formData, photoUrl },
            });

            toast.success(verifyRes.data.message);
            setExistingResume(verifyRes.data.resume);
            setStep(5);
          } catch (err: any) {
            toast.error(err.response?.data?.error || "Error saving resume to database.");
          }
        },
        prefill: {
          name: formData.fullName || user.name || "User",
          email: formData.email || user.email || "user@example.com",
        },
        theme: { color: "#1B4FD8" },
        modal: {
          ondismiss: () => toast.info("Payment cancelled."),
        },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (error: any) {
      toast.error(error.response?.data?.error || "Verification or Upload failed");
    } finally {
      setIsLoading(false);
    }
  };

  const activeStepNumber = step === 5 ? 3 : step;

  return (
    <>
      <Head>
        <title>Resume Builder | InternArea</title>
        <script src="https://checkout.razorpay.com/v1/checkout.js" async />
      </Head>

      <SidebarLayout>
        <div className="portal-content-pad">
          {step < 5 && (
            <div style={{ marginBottom: 24 }}>
              <h1 className="heading-page" style={{ fontSize: "clamp(1.5rem, 2.5vw, 1.875rem)", marginBottom: 4 }}>
                ATS Resume Builder
              </h1>
              <p style={{ fontSize: "var(--text-sm)", color: "var(--color-neutral-500)", margin: "0 0 20px" }}>
                Generate an ATS-compliant resume attached automatically to your applications.
              </p>

              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                {[
                  { n: 1, label: "1. Resume Details" },
                  { n: 2, label: "2. OTP & Payment (₹50)" },
                  { n: 3, label: "3. Ready to Apply" },
                ].map((s) => (
                  <div
                    key={s.n}
                    style={{
                      padding: "7px 14px",
                      borderRadius: "var(--radius-full)",
                      fontSize: "var(--text-xs)",
                      fontWeight: 700,
                      background: activeStepNumber >= s.n ? "var(--color-brand-700)" : "var(--color-neutral-100)",
                      color: activeStepNumber >= s.n ? "var(--color-on-primary)" : "var(--color-neutral-600)",
                    }}
                  >
                    {s.label}
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="card" style={{ maxWidth: 780, padding: "32px" }}>
              <form onSubmit={handleGenerateOTP} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }} className="resume-grid">
                  <div>
                    <label htmlFor="res-fullName" style={{ display: "block", fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--color-neutral-700)", marginBottom: 6 }}>
                      Full Name *
                    </label>
                    <input id="res-fullName" required type="text" name="fullName" value={formData.fullName} onChange={handleChange} className="input" placeholder="e.g. Aarav Sharma" />
                  </div>
                  <div>
                    <label htmlFor="res-email" style={{ display: "block", fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--color-neutral-700)", marginBottom: 6 }}>
                      Email *
                    </label>
                    <input id="res-email" required type="email" name="email" value={formData.email} onChange={handleChange} className="input" placeholder="e.g. aarav@example.com" />
                  </div>
                  <div>
                    <label htmlFor="res-phone" style={{ display: "block", fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--color-neutral-700)", marginBottom: 6 }}>
                      Phone Number *
                    </label>
                    <input id="res-phone" required type="text" name="phone" value={formData.phone} onChange={handleChange} className="input" placeholder="e.g. +91 98765 43210" />
                  </div>
                  <div>
                    <span style={{ display: "block", fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--color-neutral-700)", marginBottom: 6 }}>
                      Profile Photo
                    </span>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <label className="btn btn-secondary btn-sm">
                        <Upload size={14} /> Upload Photo
                        <input type="file" accept="image/*" onChange={handlePhotoChange} style={{ display: "none" }} />
                      </label>
                      {photoPreview && (
                        <img src={photoPreview} alt="Preview" style={{ width: 40, height: 40, borderRadius: "var(--radius-full)", objectFit: "cover", border: "2px solid var(--color-brand-200)" }} />
                      )}
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="res-qual" style={{ display: "block", fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--color-neutral-700)", marginBottom: 6 }}>
                    Educational Qualifications *
                  </label>
                  <textarea id="res-qual" required name="qualifications" value={formData.qualifications} onChange={handleChange} rows={3} className="input" placeholder="e.g. B.Tech in Computer Science, ABC University, 2022–2026…" style={{ resize: "vertical" }} />
                </div>

                <div>
                  <label htmlFor="res-exp" style={{ display: "block", fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--color-neutral-700)", marginBottom: 6 }}>
                    Experience &amp; Skills *
                  </label>
                  <textarea id="res-exp" required name="experience" value={formData.experience} onChange={handleChange} rows={3} className="input" placeholder="e.g. Frontend Developer Intern at TechCorp. Skills: React, TypeScript, Node.js, SQL…" style={{ resize: "vertical" }} />
                </div>

                <div>
                  <label htmlFor="res-summary" style={{ display: "block", fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--color-neutral-700)", marginBottom: 6 }}>
                    Personal Info / Summary *
                  </label>
                  <textarea id="res-summary" required name="personalInfo" value={formData.personalInfo} onChange={handleChange} rows={2} className="input" placeholder="Brief professional summary highlighting your career goals…" style={{ resize: "vertical" }} />
                </div>

                <button type="submit" disabled={isLoading} className="btn btn-primary" style={{ marginTop: 4 }}>
                  {isLoading ? "Processing…" : "Proceed to verification (₹50)"}
                </button>
              </form>
            </div>
          )}

          {step === 2 && (
            <div className="card" style={{ maxWidth: 440, margin: "32px auto 0", padding: "36px 28px", textAlign: "center" }}>
              <div style={{ width: 54, height: 54, borderRadius: "50%", background: "var(--color-brand-50)", border: "1px solid var(--color-brand-200)", color: "var(--color-brand-700)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
                <Lock size={24} />
              </div>
              <h2 style={{ fontSize: "var(--text-lg)", fontWeight: 800, color: "var(--color-neutral-950)", marginBottom: 6 }}>
                Verify Your Email
              </h2>
              <p style={{ fontSize: "var(--text-xs)", color: "var(--color-neutral-500)", marginBottom: 20 }}>
                Enter the 6-digit OTP sent to your registered email to confirm authorization.
              </p>
              <form onSubmit={handleVerifyAndPay} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <label htmlFor="resume-otp" className="sr-only">6-digit OTP</label>
                <input
                  id="resume-otp"
                  type="text"
                  maxLength={6}
                  placeholder="• • • • • •"
                  className="input"
                  style={{ textAlign: "center", letterSpacing: "0.25em", fontSize: "var(--text-xl)", fontWeight: 700, fontFamily: "var(--font-mono)" }}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  required
                />
                <button type="submit" disabled={isLoading} className="btn btn-primary">
                  {isLoading ? "Verifying…" : "Verify OTP & Pay ₹50"}
                </button>
              </form>
              <button
                type="button"
                onClick={() => setStep(1)}
                style={{ display: "inline-flex", alignItems: "center", gap: 5, background: "none", border: "none", color: "var(--color-neutral-600)", fontSize: "var(--text-xs)", fontWeight: 600, marginTop: 14, cursor: "pointer", whiteSpace: "nowrap" }}
              >
                <ArrowLeft size={13} /> Back to edit
              </button>
            </div>
          )}

          {step === 5 && existingResume && (
            <div style={{ maxWidth: 840 }}>
              <div className="no-print" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20, flexWrap: "wrap", gap: 12 }}>
                <div>
                  <h1 className="heading-page" style={{ fontSize: "var(--text-xl)", margin: 0 }}>Your Verified ATS Resume</h1>
                  <p style={{ fontSize: "var(--text-xs)", color: "var(--color-neutral-500)", margin: "4px 0 0" }}>
                    Automatically attached whenever you apply to positions.
                  </p>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span className="badge badge-approved">
                    <Check size={12} /> Active &amp; Attached
                  </span>
                  <button type="button" onClick={() => window.print()} className="btn btn-secondary btn-sm">
                    <Printer size={14} /> Print / PDF
                  </button>
                </div>
              </div>

              <div className="card" style={{ padding: "40px", background: "var(--color-surface)", borderTop: "6px solid var(--color-brand-700)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 24, borderBottom: "1px solid var(--border-subtle)", paddingBottom: 24, marginBottom: 28, flexWrap: "wrap" }}>
                  {existingResume.photoUrl ? (
                    <img src={existingResume.photoUrl} alt="Profile" style={{ width: 84, height: 84, borderRadius: "var(--radius-full)", objectFit: "cover", border: "3px solid var(--border-default)" }} />
                  ) : (
                    <div style={{ width: 84, height: 84, borderRadius: "var(--radius-full)", background: "var(--color-brand-50)", color: "var(--color-brand-700)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <UserIcon size={36} />
                    </div>
                  )}
                  <div>
                    <h2 style={{ fontSize: "var(--text-2xl)", fontWeight: 800, color: "var(--color-neutral-950)", margin: 0 }}>
                      {existingResume.fullName}
                    </h2>
                    <div style={{ fontSize: "var(--text-sm)", color: "var(--color-neutral-600)", marginTop: 6, display: "flex", gap: 14, flexWrap: "wrap" }}>
                      <span>{existingResume.email}</span>
                      <span className="tabular-nums">{existingResume.phone}</span>
                    </div>
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                  <div>
                    <h3 style={{ fontSize: "var(--text-sm)", fontWeight: 700, color: "var(--color-brand-900)", borderBottom: "1px solid var(--color-brand-100)", paddingBottom: 6, marginBottom: 10, display: "flex", alignItems: "center", gap: 6 }}>
                      <UserIcon size={14} /> Profile summary
                    </h3>
                    <p style={{ fontSize: "var(--text-sm)", color: "var(--color-neutral-700)", lineHeight: 1.75, margin: 0 }}>
                      {existingResume.personalInfo}
                    </p>
                  </div>

                  <div>
                    <h3 style={{ fontSize: "var(--text-sm)", fontWeight: 700, color: "var(--color-brand-900)", borderBottom: "1px solid var(--color-brand-100)", paddingBottom: 6, marginBottom: 10, display: "flex", alignItems: "center", gap: 6 }}>
                      <GraduationCap size={14} /> Education and qualifications
                    </h3>
                    <p style={{ fontSize: "var(--text-sm)", color: "var(--color-neutral-700)", lineHeight: 1.75, whiteSpace: "pre-wrap", margin: 0 }}>
                      {existingResume.qualifications}
                    </p>
                  </div>

                  <div>
                    <h3 style={{ fontSize: "var(--text-sm)", fontWeight: 700, color: "var(--color-brand-900)", borderBottom: "1px solid var(--color-brand-100)", paddingBottom: 6, marginBottom: 10, display: "flex", alignItems: "center", gap: 6 }}>
                      <Briefcase size={14} /> Experience and skills
                    </h3>
                    <p style={{ fontSize: "var(--text-sm)", color: "var(--color-neutral-700)", lineHeight: 1.75, whiteSpace: "pre-wrap", margin: 0 }}>
                      {existingResume.experience}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </SidebarLayout>

      <style>{`
        @media (max-width: 640px) {
          .resume-grid { grid-template-columns: minmax(0, 1fr) !important; }
        }
      `}</style>
    </>
  );
}
