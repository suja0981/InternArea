import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { auth, provider } from "../firebase/firebase";
import {
  ChevronDown,
  Globe,
  X,
  Menu,
  Eye,
  EyeOff,
  Mail,
  Lock,
  User as UserIcon,
  Briefcase,
  Shield,
  Building2,
  GraduationCap,
  ArrowRight,
  LogOut,
} from "lucide-react";
import {
  signInWithPopup,
  signOut,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";
import { selectuser } from "@/Feature/Userslice";
import axios from "axios";
import Head from "next/head";

type GoogleTranslateWindow = Window & { googleTranslateElementInit?: () => void };

const languages = [
  { code: "en", name: "English" },
  { code: "es", name: "Spanish" },
  { code: "hi", name: "Hindi" },
  { code: "pt", name: "Portuguese" },
  { code: "zh-CN", name: "Chinese" },
  { code: "fr", name: "French" },
];

const navLinks = [
  { href: "/job", label: "Jobs" },
  { href: "/internship", label: "Internships" },
  { href: "/public-space", label: "Community" },
  { href: "/pricing", label: "Pricing" },
  { href: "/resume", label: "Resume" },
];

const Navbar = () => {
  const user = useSelector(selectuser);
  const router = useRouter();

  const [isLangOpen, setIsLangOpen] = useState(false);
  const [currentLang, setCurrentLang] = useState("en");
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const langMenuRef = useRef<HTMLDivElement>(null);

  // Auth Modal State
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authRole, setAuthRole] = useState<"candidate" | "employer">("candidate");
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [employerUsername, setEmployerUsername] = useState("");
  const [employerPassword, setEmployerPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);

  // Chrome OTP
  const [isChromeOtpModalOpen, setIsChromeOtpModalOpen] = useState(false);
  const [chromeOtp, setChromeOtp] = useState("");
  const [loginRecordId, setLoginRecordId] = useState("");
  const [pendingUserUid, setPendingUserUid] = useState("");

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsLangOpen(false);
        setIsMobileOpen(false);
        if (isAuthOpen) setIsAuthOpen(false);
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) {
        setIsLangOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isAuthOpen]);

  useEffect(() => {
    (window as GoogleTranslateWindow).googleTranslateElementInit = () => {
      new (window as any).google.translate.TranslateElement(
        { pageLanguage: "en", includedLanguages: "en,es,hi,pt,zh-CN,fr", autoDisplay: false },
        "google_translate_element"
      );
    };
  }, []);

  const openAuth = (mode: "login" | "register", role: "candidate" | "employer" = "candidate") => {
    setAuthRole(role);
    setAuthMode(mode);
    setAuthEmail("");
    setAuthPassword("");
    setAuthName("");
    setEmployerUsername("");
    setEmployerPassword("");
    setShowPassword(false);
    setIsAuthOpen(true);
    setIsMobileOpen(false);
  };

  const triggerTranslation = (langCode: string) => {
    const select = document.querySelector(".goog-te-combo") as HTMLSelectElement;
    if (select) {
      select.value = langCode;
      select.dispatchEvent(new Event("change"));
    }
    setCurrentLang(langCode);
    setIsLangOpen(false);
  };

  const handleLanguageSelect = (langCode: string) => triggerTranslation(langCode);

  const trackLogin = async (currentUser: any) => {
    const ua = navigator.userAgent;
    const browser =
      /Chrome/i.test(ua) && !/Edge|Edg/i.test(ua)
        ? "Chrome"
        : /Firefox/i.test(ua)
          ? "Firefox"
          : /Safari/i.test(ua) && !/Chrome/i.test(ua)
            ? "Safari"
            : "Other";
    const os = /Windows/i.test(ua)
      ? "Windows"
      : /Mac/i.test(ua)
        ? "MacOS"
        : /Linux/i.test(ua)
          ? "Linux"
          : /Android/i.test(ua)
            ? "Android"
            : /iOS|iPhone|iPad/i.test(ua)
              ? "iOS"
              : "Other";
    const deviceType = /Mobile|Android|iP(hone|od|ad)/i.test(ua) ? "Mobile" : "Desktop";

    const trackRes = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/track-login`, {
      uid: currentUser.uid,
      email: currentUser.email,
      browser,
      os,
      deviceType,
    });

    if (trackRes.status === 202) {
      setLoginRecordId(trackRes.data.recordId);
      setPendingUserUid(currentUser.uid);
      setIsChromeOtpModalOpen(true);
    } else {
      toast.success(authMode === "register" ? "Account created successfully." : "Logged in successfully.");
    }
  };

  const handleGoogleLogin = async () => {
    setIsAuthOpen(false);
    try {
      const result = await signInWithPopup(auth, provider);
      await trackLogin(result.user).catch(() => signOut(auth));
    } catch (error: any) {
      signOut(auth);
      toast.error(error.response?.data?.error || "Google login failed");
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authEmail || !authPassword) {
      toast.error("Please fill in all fields");
      return;
    }
    setAuthLoading(true);
    try {
      const result = await signInWithEmailAndPassword(auth, authEmail, authPassword);
      setIsAuthOpen(false);
      await trackLogin(result.user).catch(() => signOut(auth));
    } catch (error: any) {
      const code = error.code;
      if (code === "auth/user-not-found") toast.error("No account found. Please create one.");
      else if (code === "auth/wrong-password" || code === "auth/invalid-credential")
        toast.error("Incorrect password.");
      else if (code === "auth/invalid-email") toast.error("Invalid email address.");
      else toast.error("Login failed. Please try again.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleEmailRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authName.trim() || !authEmail || !authPassword) {
      toast.error("Please fill in all fields");
      return;
    }
    if (authPassword.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    setAuthLoading(true);
    try {
      const result = await createUserWithEmailAndPassword(auth, authEmail, authPassword);
      await updateProfile(result.user, { displayName: authName.trim() });
      setIsAuthOpen(false);
      await trackLogin(result.user).catch(() => signOut(auth));
    } catch (error: any) {
      const code = error.code;
      if (code === "auth/email-already-in-use") toast.error("An account with this email already exists.");
      else if (code === "auth/invalid-email") toast.error("Invalid email address.");
      else if (code === "auth/weak-password") toast.error("Password is too weak.");
      else toast.error("Registration failed. Please try again.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleEmployerLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!employerUsername || !employerPassword) {
      toast.error("Please enter employer username and password");
      return;
    }
    setAuthLoading(true);
    try {
      const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/adminlogin`, {
        username: employerUsername,
        password: employerPassword,
      });
      if (res.data.token) {
        localStorage.setItem("adminToken", res.data.token);
        toast.success("Signed in to Employer Portal.");
        setIsAuthOpen(false);
        router.push("/adminpanel");
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Invalid employer credentials");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleVerifyChromeOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/verify-login-otp`, {
        uid: pendingUserUid,
        otp: chromeOtp,
        recordId: loginRecordId,
      });
      toast.success("Login verified.");
      setIsChromeOtpModalOpen(false);
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Invalid OTP");
    }
  };

  const handleLogout = () => {
    signOut(auth);
  };

  const isActive = (href: string) =>
    router.pathname === href || (href !== "/" && router.pathname.startsWith(href));

  return (
    <>
      <Head>
        <script src="//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit" async />
        <style>{`
          .goog-te-banner-frame.skiptranslate, .goog-te-gadget-icon { display: none !important; }
          body { top: 0px !important; }
          #google_translate_element { display: none !important; }
        `}</style>
      </Head>

      <div id="google_translate_element" />

      <header
        className="no-print"
        style={{
          position: "sticky",
          top: 0,
          zIndex: "var(--z-header)" as any,
          width: "100%",
          background: "var(--color-surface)",
          borderBottom: isScrolled ? "1px solid var(--border-strong)" : "1px solid var(--border-default)",
          boxShadow: isScrolled ? "var(--shadow-sm)" : "none",
          transition: "border-color var(--dur-short) var(--ease-out)",
        }}
      >
        <div
          style={{
            maxWidth: 1280,
            margin: "0 auto",
            padding: "10px 24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            position: "relative",
            minHeight: 64,
          }}
        >
          {/* Brand */}
          <Link
            href="/"
            aria-label="InternArea home"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              textDecoration: "none",
              zIndex: 2,
            }}
          >
            <div
              style={{
                width: 36,
                height: 36,
                background: "var(--color-brand-700)",
                borderRadius: "var(--radius-sm)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Briefcase size={18} color="var(--color-on-primary)" />
            </div>
            <span
              style={{
                fontWeight: 800,
                fontSize: "var(--text-lg)",
                color: "var(--color-neutral-950)",
                letterSpacing: "-0.025em",
                lineHeight: 1.1,
              }}
            >
              Intern<span style={{ color: "var(--color-brand-700)" }}>Area</span>
            </span>
          </Link>

          {/* Center Nav */}
          <nav aria-label="Main navigation" className="nav-center-capsule">
            {navLinks.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  style={{
                    padding: "7px 14px",
                    borderRadius: "var(--radius-full)",
                    fontSize: "var(--text-sm)",
                    fontWeight: 600,
                    color: active ? "var(--color-on-primary)" : "var(--color-neutral-700)",
                    background: active ? "var(--color-brand-700)" : "transparent",
                    textDecoration: "none",
                    whiteSpace: "nowrap",
                  }}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Actions */}
          <div className="nav-desktop-actions" style={{ zIndex: 2, display: "flex", alignItems: "center", gap: 8 }}>
            <div ref={langMenuRef} style={{ position: "relative" }}>
              <button
                type="button"
                onClick={() => setIsLangOpen(!isLangOpen)}
                aria-expanded={isLangOpen}
                aria-haspopup="listbox"
                aria-label="Select display language"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  height: 38,
                  padding: "0 12px",
                  borderRadius: "var(--radius-full)",
                  border: "1px solid var(--border-default)",
                  background: "var(--color-surface)",
                  color: "var(--color-neutral-700)",
                  fontSize: "var(--text-xs)",
                  fontWeight: 600,
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                <Globe size={14} color="var(--color-brand-700)" />
                <span>{languages.find((l) => l.code === currentLang)?.name || "English"}</span>
                <ChevronDown size={12} />
              </button>

              {isLangOpen && (
                <div
                  role="listbox"
                  aria-label="Languages"
                  style={{
                    position: "absolute",
                    right: 0,
                    top: "calc(100% + 8px)",
                    background: "var(--color-surface)",
                    border: "1px solid var(--border-default)",
                    borderRadius: "var(--radius-md)",
                    boxShadow: "var(--shadow-lg)",
                    zIndex: "var(--z-dropdown)" as any,
                    minWidth: 160,
                    overflow: "hidden",
                    padding: "4px",
                  }}
                >
                  {languages.map((lang) => (
                    <button
                      type="button"
                      role="option"
                      aria-selected={currentLang === lang.code}
                      key={lang.code}
                      onClick={() => handleLanguageSelect(lang.code)}
                      style={{
                        display: "block",
                        width: "100%",
                        textAlign: "left",
                        padding: "9px 12px",
                        borderRadius: "var(--radius-sm)",
                        fontSize: "var(--text-xs)",
                        color: currentLang === lang.code ? "var(--color-brand-900)" : "var(--color-neutral-700)",
                        background: currentLang === lang.code ? "var(--color-brand-50)" : "transparent",
                        fontWeight: currentLang === lang.code ? 700 : 500,
                        cursor: "pointer",
                        border: "none",
                      }}
                    >
                      {lang.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {user ? (
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Link
                  href="/profile"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    height: 38,
                    padding: "0 14px 0 5px",
                    borderRadius: "var(--radius-full)",
                    background: "var(--color-brand-50)",
                    border: "1px solid var(--color-brand-200)",
                    textDecoration: "none",
                  }}
                >
                  <img
                    src={user.photo || "/logo.png"}
                    alt={user.name || "Profile"}
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: "var(--radius-full)",
                      objectFit: "cover",
                      border: "1.5px solid var(--color-brand-700)",
                    }}
                  />
                  <span
                    style={{
                      fontSize: "var(--text-xs)",
                      fontWeight: 700,
                      color: "var(--color-brand-950)",
                      maxWidth: 96,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {user.name?.split(" ")[0] || "Dashboard"}
                  </span>
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  title="Sign out"
                  aria-label="Sign out"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: 38,
                    height: 38,
                    borderRadius: "var(--radius-full)",
                    border: "1px solid var(--border-default)",
                    background: "var(--color-surface)",
                    color: "var(--color-neutral-600)",
                    cursor: "pointer",
                  }}
                >
                  <LogOut size={15} />
                </button>
              </div>
            ) : (
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <button
                  type="button"
                  onClick={() => openAuth("login", "employer")}
                  className="btn btn-secondary btn-sm"
                  style={{ borderRadius: "var(--radius-full)", height: 38 }}
                >
                  <Building2 size={13} />
                  <span>Employers</span>
                </button>

                <button
                  type="button"
                  onClick={() => openAuth("login", "candidate")}
                  className="btn btn-ghost btn-sm"
                  style={{ borderRadius: "var(--radius-full)", height: 38 }}
                >
                  Log in
                </button>

                <button
                  type="button"
                  onClick={() => openAuth("register", "candidate")}
                  className="btn btn-primary btn-sm"
                  style={{ borderRadius: "var(--radius-full)", height: 38, padding: "0 18px" }}
                >
                  Sign up
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsMobileOpen(!isMobileOpen)}
            className="nav-mobile-toggle"
            aria-expanded={isMobileOpen}
            aria-label={isMobileOpen ? "Close navigation menu" : "Open navigation menu"}
            style={{
              alignItems: "center",
              justifyContent: "center",
              width: 44,
              height: 44,
              borderRadius: "var(--radius-full)",
              border: "1px solid var(--border-default)",
              background: "var(--color-surface)",
              color: "var(--color-neutral-800)",
              cursor: "pointer",
              zIndex: 2,
            }}
          >
            {isMobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {isMobileOpen && (
          <div
            style={{
              padding: "16px 20px 24px",
              background: "var(--color-surface)",
              borderTop: "1px solid var(--border-default)",
              display: "flex",
              flexDirection: "column",
              gap: 6,
            }}
          >
            <nav aria-label="Mobile navigation" style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsMobileOpen(false)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    minHeight: 44,
                    padding: "10px 14px",
                    borderRadius: "var(--radius-md)",
                    fontSize: "var(--text-sm)",
                    fontWeight: 600,
                    color: isActive(link.href) ? "var(--color-brand-900)" : "var(--color-neutral-700)",
                    background: isActive(link.href) ? "var(--color-brand-50)" : "transparent",
                    textDecoration: "none",
                  }}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <div style={{ padding: "12px 14px", borderTop: "1px solid var(--border-subtle)", marginTop: 6 }}>
              <div style={{ fontSize: "var(--text-xs)", color: "var(--color-neutral-600)", fontWeight: 600, marginBottom: 8 }}>
                Language
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {languages.map((lang) => (
                  <button
                    type="button"
                    key={lang.code}
                    aria-pressed={currentLang === lang.code}
                    onClick={() => {
                      handleLanguageSelect(lang.code);
                      setIsMobileOpen(false);
                    }}
                    style={{
                      padding: "6px 12px",
                      borderRadius: "var(--radius-full)",
                      fontSize: "var(--text-xs)",
                      fontWeight: currentLang === lang.code ? 700 : 500,
                      border: currentLang === lang.code ? "1px solid var(--color-brand-700)" : "1px solid var(--border-default)",
                      background: currentLang === lang.code ? "var(--color-brand-50)" : "var(--color-surface)",
                      color: currentLang === lang.code ? "var(--color-brand-900)" : "var(--color-neutral-700)",
                      cursor: "pointer",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {lang.name}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ padding: "14px 0 4px", borderTop: "1px solid var(--border-subtle)", display: "flex", flexDirection: "column", gap: 8 }}>
              {user ? (
                <>
                  <Link
                    href="/profile"
                    onClick={() => setIsMobileOpen(false)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      textDecoration: "none",
                      padding: "10px 14px",
                      borderRadius: "var(--radius-md)",
                      background: "var(--color-brand-50)",
                      border: "1px solid var(--color-brand-200)",
                    }}
                  >
                    <img src={user.photo || "/logo.png"} alt="Profile" style={{ width: 30, height: 30, borderRadius: "var(--radius-full)" }} />
                    <span style={{ fontSize: "var(--text-sm)", fontWeight: 700, color: "var(--color-brand-900)" }}>
                      Candidate Dashboard
                    </span>
                  </Link>
                  <button type="button" onClick={() => { handleLogout(); setIsMobileOpen(false); }} className="btn btn-outline">
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button type="button" onClick={() => openAuth("login", "candidate")} className="btn btn-outline" style={{ flex: 1 }}>
                      Log in
                    </button>
                    <button type="button" onClick={() => openAuth("register", "candidate")} className="btn btn-primary" style={{ flex: 1 }}>
                      Sign up
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => openAuth("login", "employer")}
                    className="btn btn-secondary"
                    style={{ width: "100%" }}
                  >
                    <Building2 size={15} /> Employer Login
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* ─── ROLE-BASED AUTH MODAL ─────────────────────────────────────── */}
      {isAuthOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-modal-title"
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
            if (e.target === e.currentTarget) setIsAuthOpen(false);
          }}
        >
          <div
            style={{
              background: "var(--color-surface)",
              borderRadius: "var(--radius-2xl)",
              boxShadow: "var(--shadow-2xl)",
              border: "1px solid var(--border-default)",
              width: "100%",
              maxWidth: 460,
              overflow: "hidden",
              maxHeight: "94vh",
              overflowY: "auto",
            }}
          >
            <div
              style={{
                background: "var(--color-neutral-950)",
                padding: "24px 28px 20px",
                position: "relative",
                color: "var(--color-on-dark)",
              }}
            >
              <button
                type="button"
                aria-label="Close authentication modal"
                onClick={() => setIsAuthOpen(false)}
                style={{
                  position: "absolute",
                  top: 16,
                  right: 16,
                  background: "var(--color-surface-dark-mid)",
                  border: "none",
                  borderRadius: "var(--radius-full)",
                  width: 34,
                  height: 34,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  color: "var(--color-on-dark)",
                }}
              >
                <X size={16} />
              </button>

              <h2 id="auth-modal-title" style={{ fontSize: "var(--text-xl)", fontWeight: 800, margin: 0, lineHeight: 1.2 }}>
                {authRole === "candidate"
                  ? authMode === "login"
                    ? "Job Seeker Sign In"
                    : "Create Candidate Account"
                  : "Employer Portal"}
              </h2>
              <p style={{ fontSize: "var(--text-xs)", color: "var(--color-on-dark-muted)", marginTop: 6, marginBottom: 0 }}>
                {authRole === "candidate"
                  ? "Apply to verified jobs and manage your ATS resume."
                  : "Manage company vacancies, review applicants, and hire."}
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Select account role"
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                padding: "5px",
                margin: "18px 24px 0",
                background: "var(--color-neutral-100)",
                borderRadius: "var(--radius-md)",
                gap: 4,
              }}
            >
              <button
                type="button"
                role="tab"
                aria-selected={authRole === "candidate"}
                onClick={() => setAuthRole("candidate")}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  padding: "10px 12px",
                  borderRadius: "var(--radius-sm)",
                  border: "none",
                  background: authRole === "candidate" ? "var(--color-surface)" : "transparent",
                  color: authRole === "candidate" ? "var(--color-brand-900)" : "var(--color-neutral-600)",
                  fontWeight: authRole === "candidate" ? 700 : 500,
                  fontSize: "var(--text-xs)",
                  cursor: "pointer",
                }}
              >
                <GraduationCap size={16} />
                <span>Job Seeker</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={authRole === "employer"}
                onClick={() => setAuthRole("employer")}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  padding: "10px 12px",
                  borderRadius: "var(--radius-sm)",
                  border: "none",
                  background: authRole === "employer" ? "var(--color-surface)" : "transparent",
                  color: authRole === "employer" ? "var(--color-brand-900)" : "var(--color-neutral-600)",
                  fontWeight: authRole === "employer" ? 700 : 500,
                  fontSize: "var(--text-xs)",
                  cursor: "pointer",
                }}
              >
                <Building2 size={15} />
                <span>Employer</span>
              </button>
            </div>

            {authRole === "candidate" && (
              <div style={{ padding: "16px 28px 26px" }}>
                <div style={{ display: "flex", borderBottom: "1px solid var(--border-subtle)", marginBottom: 16 }}>
                  {(["login", "register"] as const).map((mode) => (
                    <button
                      type="button"
                      key={mode}
                      onClick={() => setAuthMode(mode)}
                      style={{
                        flex: 1,
                        padding: "10px 0",
                        fontSize: "var(--text-sm)",
                        fontWeight: 700,
                        color: authMode === mode ? "var(--color-brand-900)" : "var(--color-neutral-500)",
                        background: "transparent",
                        border: "none",
                        borderBottom: authMode === mode ? "2px solid var(--color-brand-700)" : "2px solid transparent",
                        cursor: "pointer",
                      }}
                    >
                      {mode === "login" ? "Sign In" : "Create Account"}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  className="btn btn-outline"
                  style={{ width: "100%", marginBottom: 16, justifyContent: "center" }}
                >
                  <img src="https://www.svgrepo.com/show/475656/google-color.svg" style={{ width: 17, height: 17 }} alt="" />
                  Continue with Google
                </button>

                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
                  <div style={{ flex: 1, height: 1, background: "var(--border-default)" }} />
                  <span style={{ fontSize: "var(--text-xs)", color: "var(--color-neutral-500)", fontWeight: 500 }}>
                    or with email
                  </span>
                  <div style={{ flex: 1, height: 1, background: "var(--border-default)" }} />
                </div>

                <form onSubmit={authMode === "login" ? handleEmailLogin : handleEmailRegister} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {authMode === "register" && (
                    <div>
                      <label htmlFor="auth-name" className="sr-only">Full Name</label>
                      <div style={{ position: "relative" }}>
                        <UserIcon size={15} style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", color: "var(--color-neutral-400)" }} />
                        <input
                          id="auth-name"
                          type="text"
                          placeholder="Full Name"
                          value={authName}
                          onChange={(e) => setAuthName(e.target.value)}
                          required
                          className="input"
                          style={{ paddingLeft: 38 }}
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label htmlFor="auth-email" className="sr-only">Email address</label>
                    <div style={{ position: "relative" }}>
                      <Mail size={15} style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", color: "var(--color-neutral-400)" }} />
                      <input
                        id="auth-email"
                        type="email"
                        placeholder="Email address"
                        value={authEmail}
                        onChange={(e) => setAuthEmail(e.target.value)}
                        required
                        className="input"
                        style={{ paddingLeft: 38 }}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="auth-password" className="sr-only">Password</label>
                    <div style={{ position: "relative" }}>
                      <Lock size={15} style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", color: "var(--color-neutral-400)" }} />
                      <input
                        id="auth-password"
                        type={showPassword ? "text" : "password"}
                        placeholder={authMode === "register" ? "Password (min. 6 chars)" : "Password"}
                        value={authPassword}
                        onChange={(e) => setAuthPassword(e.target.value)}
                        required
                        className="input"
                        style={{ paddingLeft: 38, paddingRight: 44 }}
                      />
                      <button
                        type="button"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        onClick={() => setShowPassword(!showPassword)}
                        style={{
                          position: "absolute",
                          right: 6,
                          top: "50%",
                          transform: "translateY(-50%)",
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          color: "var(--color-neutral-500)",
                          width: 34,
                          height: 34,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                  </div>

                  {authMode === "login" && (
                    <div style={{ textAlign: "right", marginTop: -2 }}>
                      <Link
                        href="/forgot-password"
                        onClick={() => setIsAuthOpen(false)}
                        style={{ fontSize: "var(--text-xs)", color: "var(--color-brand-900)", fontWeight: 600 }}
                      >
                        Forgot password?
                      </Link>
                    </div>
                  )}

                  <button type="submit" disabled={authLoading} className="btn btn-primary" style={{ marginTop: 4, width: "100%" }}>
                    {authLoading
                      ? "Processing…"
                      : authMode === "login"
                        ? "Sign In as Job Seeker"
                        : "Create Candidate Account"}
                  </button>
                </form>
              </div>
            )}

            {authRole === "employer" && (
              <div style={{ padding: "20px 28px 28px" }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "12px 14px",
                    borderRadius: "var(--radius-md)",
                    background: "var(--color-brand-50)",
                    border: "1px solid var(--color-brand-200)",
                    marginBottom: 16,
                  }}
                >
                  <Building2 size={18} color="var(--color-brand-700)" />
                  <div style={{ fontSize: "var(--text-xs)", color: "var(--color-brand-950)", lineHeight: 1.45 }}>
                    Enter your organization credentials to manage vacancies and candidates.
                  </div>
                </div>

                <form onSubmit={handleEmployerLogin} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  <div>
                    <label htmlFor="employer-user" className="sr-only">Employer Username</label>
                    <div style={{ position: "relative" }}>
                      <UserIcon size={15} style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", color: "var(--color-neutral-400)" }} />
                      <input
                        id="employer-user"
                        type="text"
                        placeholder="Employer Username / ID"
                        value={employerUsername}
                        onChange={(e) => setEmployerUsername(e.target.value)}
                        required
                        className="input"
                        style={{ paddingLeft: 38 }}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="employer-pass" className="sr-only">Employer Password</label>
                    <div style={{ position: "relative" }}>
                      <Lock size={15} style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", color: "var(--color-neutral-400)" }} />
                      <input
                        id="employer-pass"
                        type={showPassword ? "text" : "password"}
                        placeholder="Employer Password"
                        value={employerPassword}
                        onChange={(e) => setEmployerPassword(e.target.value)}
                        required
                        className="input"
                        style={{ paddingLeft: 38, paddingRight: 44 }}
                      />
                      <button
                        type="button"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        onClick={() => setShowPassword(!showPassword)}
                        style={{
                          position: "absolute",
                          right: 6,
                          top: "50%",
                          transform: "translateY(-50%)",
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          color: "var(--color-neutral-500)",
                          width: 34,
                          height: 34,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                  </div>

                  <button type="submit" disabled={authLoading} className="btn btn-primary" style={{ marginTop: 4, width: "100%" }}>
                    {authLoading ? "Logging in…" : <>Enter Employer Dashboard <ArrowRight size={16} /></>}
                  </button>
                </form>

                <div style={{ marginTop: 16, textAlign: "center", fontSize: "var(--text-xs)", color: "var(--color-neutral-500)" }}>
                  Need to post a job directly?{" "}
                  <Link href="/postjob" onClick={() => setIsAuthOpen(false)} style={{ color: "var(--color-brand-900)", fontWeight: 700 }}>
                    Post Vacancy
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ─── CHROME OTP MODAL ────────────────────────────────── */}
      {isChromeOtpModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="chrome-otp-title"
          style={{
            position: "fixed",
            inset: 0,
            background: "var(--color-overlay-strong)",
            zIndex: 9999,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: 24,
          }}
        >
          <div
            style={{
              maxWidth: 420,
              width: "100%",
              background: "var(--color-surface)",
              border: "1px solid var(--border-default)",
              borderRadius: "var(--radius-xl)",
              boxShadow: "var(--shadow-2xl)",
              padding: "36px 32px",
              textAlign: "center",
            }}
          >
            <div style={{ width: 56, height: 56, background: "var(--color-brand-100)", borderRadius: "var(--radius-full)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 18px" }}>
              <Shield size={26} color="var(--color-brand-700)" />
            </div>
            <h2 id="chrome-otp-title" style={{ fontSize: "var(--text-2xl)", fontWeight: 800, color: "var(--color-neutral-950)", marginBottom: 8 }}>
              Security Verification
            </h2>
            <p style={{ fontSize: "var(--text-sm)", color: "var(--color-neutral-600)", marginBottom: 24, lineHeight: 1.6 }}>
              A Chrome login was detected. Enter the 6-digit OTP sent to your registered email to continue.
            </p>
            <form onSubmit={handleVerifyChromeOtp}>
              <label htmlFor="chrome-otp-input" className="sr-only">6-digit OTP</label>
              <input
                id="chrome-otp-input"
                type="text"
                maxLength={6}
                required
                value={chromeOtp}
                onChange={(e) => setChromeOtp(e.target.value)}
                placeholder="• • • • • •"
                className="input"
                style={{
                  textAlign: "center",
                  fontSize: "var(--text-2xl)",
                  letterSpacing: "0.3em",
                  fontWeight: 700,
                  marginBottom: 16,
                  fontFamily: "var(--font-mono)",
                  minHeight: 54,
                }}
              />
              <button type="submit" className="btn btn-primary" style={{ width: "100%" }}>
                Verify and Continue
              </button>
            </form>
            <button
              type="button"
              onClick={() => {
                signOut(auth);
                setIsChromeOtpModalOpen(false);
              }}
              style={{
                marginTop: 16,
                fontSize: "var(--text-sm)",
                color: "var(--color-error-600)",
                fontWeight: 600,
                background: "none",
                border: "none",
                cursor: "pointer",
              }}
            >
              Cancel Login
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
