import axios from "axios";
import { User, Lock, Shield, ArrowLeft, Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Link from "next/link";
import Head from "next/head";

const AdminLogin = () => {
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && localStorage.getItem("adminToken")) {
      router.push("/adminpanel");
    }
  }, [router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.username || !formData.password) {
      toast.error("Please fill in all details");
      return;
    }
    try {
      setIsLoading(true);
      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/api/admin/adminlogin`,
        formData
      );
      if (typeof window !== "undefined") {
        localStorage.setItem("adminToken", res.data.token);
      }
      toast.success("Welcome back, Administrator!");
      router.push("/adminpanel");
    } catch (error) {
      console.error(error);
      toast.error("Invalid credentials. Please verify your admin username and password.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>Admin Portal | InternArea</title>
      </Head>

      <main
        style={{
          minHeight: "100dvh",
          background: "var(--color-neutral-950)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "40px 16px",
          position: "relative",
        }}
      >
        <div style={{ maxWidth: 430, width: "100%", margin: "0 auto", position: "relative", zIndex: 1 }}>
          <div style={{ textAlign: "center", marginBottom: 28 }}>
            <div
              style={{
                width: 58,
                height: 58,
                borderRadius: "var(--radius-lg)",
                background: "var(--color-surface-dark-soft)",
                border: "1px solid var(--border-dark-strong)",
                color: "var(--color-brand-400)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 16px",
              }}
            >
              <Shield size={28} />
            </div>
            <h1 style={{ fontSize: "var(--text-2xl)", fontWeight: 800, color: "var(--color-on-dark)", marginBottom: 6 }}>
              Administrator Portal
            </h1>
            <p style={{ fontSize: "var(--text-sm)", color: "var(--color-neutral-400)", lineHeight: 1.55, margin: 0 }}>
              Sign in with authorized credentials to manage vacancies, applicants, and users.
            </p>
          </div>

          <div
            style={{
              background: "var(--color-surface-dark-card)",
              border: "1px solid var(--border-dark-strong)",
              borderRadius: "var(--radius-xl)",
              padding: "32px 28px",
            }}
          >
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <div>
                <label htmlFor="username" style={{ display: "block", fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--color-neutral-200)", marginBottom: 6 }}>
                  Admin Username
                </label>
                <div style={{ position: "relative" }}>
                  <User size={16} style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", color: "var(--color-neutral-400)" }} />
                  <input
                    id="username"
                    name="username"
                    type="text"
                    required
                    value={formData.username}
                    onChange={handleChange}
                    placeholder="Enter admin username"
                    style={{
                      width: "100%",
                      minHeight: 44,
                      padding: "11px 14px 11px 40px",
                      background: "var(--color-neutral-950)",
                      border: "1px solid var(--border-dark-strong)",
                      borderRadius: "var(--radius-md)",
                      color: "var(--color-on-dark)",
                      fontSize: "var(--text-sm)",
                    }}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" style={{ display: "block", fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--color-neutral-200)", marginBottom: 6 }}>
                  Password
                </label>
                <div style={{ position: "relative" }}>
                  <Lock size={16} style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", color: "var(--color-neutral-400)" }} />
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter admin password"
                    style={{
                      width: "100%",
                      minHeight: 44,
                      padding: "11px 44px 11px 40px",
                      background: "var(--color-neutral-950)",
                      border: "1px solid var(--border-dark-strong)",
                      borderRadius: "var(--radius-md)",
                      color: "var(--color-on-dark)",
                      fontSize: "var(--text-sm)",
                    }}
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
                      width: 34,
                      height: 34,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: "none",
                      border: "none",
                      color: "var(--color-neutral-400)",
                      cursor: "pointer",
                    }}
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={isLoading} className="btn btn-primary" style={{ width: "100%", marginTop: 6 }}>
                {isLoading ? "Authenticating…" : "Sign in to dashboard"}
              </button>

              <div style={{ textAlign: "center", marginTop: 4 }}>
                <Link href="/" style={{ fontSize: "var(--text-xs)", color: "var(--color-neutral-300)", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 5 }}>
                  <ArrowLeft size={13} /> Return to Main Website
                </Link>
              </div>
            </form>
          </div>
        </div>
      </main>
    </>
  );
};

export default AdminLogin;
