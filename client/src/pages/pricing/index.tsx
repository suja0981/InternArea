import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { Check, Zap, Star, Crown, Shield, CheckCircle } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { selectuser, selectDbUser, setDbUser as setReduxDbUser } from "@/Feature/Userslice";
import Head from "next/head";
import Navbar from "@/component/Navbar";
import Footer from "@/component/Footer";

const planRank: Record<string, number> = { Free: 0, Bronze: 1, Silver: 2, Gold: 3 };

const plans = [
  {
    name: "Free",
    price: 0,
    limits: "1 application / month",
    icon: Shield,
    tag: null,
    accent: "var(--color-neutral-700)",
    accentLight: "var(--color-neutral-100)",
    features: ["1 application per month", "Basic platform access", "Community space access"],
  },
  {
    name: "Bronze",
    price: 100,
    limits: "3 applications / month",
    icon: Star,
    tag: null,
    accent: "var(--color-warning-700)",
    accentLight: "var(--color-warning-100)",
    features: ["3 applications per month", "ATS Resume Builder included", "Application status tracking"],
  },
  {
    name: "Silver",
    price: 300,
    limits: "5 applications / month",
    icon: Zap,
    tag: "Most Popular",
    accent: "var(--color-brand-700)",
    accentLight: "var(--color-brand-50)",
    features: ["5 applications per month", "ATS Resume Builder included", "Priority support & tracking", "Early job alerts"],
    popular: true,
  },
  {
    name: "Gold",
    price: 1000,
    limits: "Unlimited applications",
    icon: Crown,
    tag: "Best Value",
    accent: "var(--color-accent-600)",
    accentLight: "var(--color-accent-50)",
    features: ["Unlimited applications / month", "ATS Resume Builder included", "24/7 dedicated support", "Resume review & early alerts"],
  },
];

export default function PricingPage() {
  const dispatch = useDispatch();
  const user = useSelector(selectuser);
  const reduxDbUser = useSelector(selectDbUser);
  const [dbUser, setDbUser] = useState<any>(reduxDbUser);
  const [dbLoading, setDbLoading] = useState(false);
  const [upgradingPlan, setUpgradingPlan] = useState<string | null>(null);
  const [lastInvoice, setLastInvoice] = useState<any>(null);

  useEffect(() => {
    if (reduxDbUser) {
      setDbUser(reduxDbUser);
      return;
    }
    if (!user?.uid) {
      setDbUser(null);
      return;
    }
    let active = true;
    setDbLoading(true);
    axios
      .get(`${process.env.NEXT_PUBLIC_API_URL}/api/users/${user.uid}`)
      .then((res) => {
        if (!active) return;
        setDbUser(res.data);
        dispatch(setReduxDbUser(res.data));
      })
      .catch((err) => console.error("Error fetching user", err))
      .finally(() => {
        if (active) setDbLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user?.uid, reduxDbUser, dispatch]);

  const handleSubscribe = useCallback(
    async (planName: string) => {
      if (!user) {
        toast.error("Please log in to subscribe.");
        return;
      }
      if (dbLoading || !dbUser) {
        toast.error("Please wait while your account loads.");
        return;
      }
      if (upgradingPlan) return;
      if (planRank[planName] <= planRank[dbUser.plan ?? "Free"]) {
        toast.error(`You are already on the ${dbUser.plan} plan.`);
        return;
      }
      if (typeof (window as any).Razorpay !== "function") {
        toast.error("Payment gateway failed to load. Please refresh and disable ad blockers.");
        return;
      }
      setUpgradingPlan(planName);
      try {
        const orderRes = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/payment/create-order`, {
          plan: planName,
          uid: user.uid,
        });
        const { order } = orderRes.data;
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
          description: `${planName} Plan (₹${order.amount / 100}/month)`,
          order_id: order.id,
          handler: async (response: any) => {
            if (!response.razorpay_signature) {
              toast.error("Missing payment signature from gateway.");
              return;
            }
            try {
              const verifyRes = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/payment/verify`, {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                plan: planName,
                uid: user.uid,
              });
              toast.success(verifyRes.data.message);
              setLastInvoice({
                ref: verifyRes.data.invoiceRef,
                plan: verifyRes.data.plan,
                transactionId: verifyRes.data.transactionId,
              });
              const updated = { ...dbUser, plan: planName, applicationsThisMonth: 0 };
              setDbUser(updated);
              dispatch(setReduxDbUser(updated));
            } catch (err: any) {
              toast.error(err.response?.data?.error || "Payment verification failed.");
            }
          },
          prefill: { name: user.name || "User", email: user.email || "" },
          theme: { color: "#1B4FD8" },
          modal: { ondismiss: () => toast.info("Payment cancelled.") },
        };
        const rzp = new (window as any).Razorpay(options);
        rzp.open();
      } catch (err: any) {
        toast.error(err.response?.data?.error || "Error initiating payment.");
      } finally {
        setUpgradingPlan(null);
      }
    },
    [user, dbUser, dbLoading, upgradingPlan, dispatch]
  );

  const currentPlanRank = planRank[dbUser?.plan ?? "Free"];

  return (
    <>
      <Head>
        <title>Pricing | InternArea</title>
        <meta
          name="description"
          content="Choose a monthly subscription plan. Free, Bronze, Silver, and Gold plans available."
        />
        <script src="https://checkout.razorpay.com/v1/checkout.js" async />
      </Head>

      <Navbar />

      <main style={{ background: "var(--color-background)", minHeight: "100vh", paddingBottom: 80 }}>
        <div
          style={{
            background: "var(--color-surface)",
            borderBottom: "1px solid var(--border-default)",
            padding: "52px 0 44px",
          }}
        >
          <div className="page-container" style={{ textAlign: "center" }}>
            <h1 className="heading-hero" style={{ fontSize: "clamp(2rem, 4vw, 3rem)", marginBottom: 12 }}>
              Simple, transparent pricing
            </h1>
            <p style={{ fontSize: "var(--text-lg)", color: "var(--color-neutral-500)", maxWidth: 500, margin: "0 auto" }}>
              Choose the plan that fits your application goals.
            </p>
            {dbUser && (
              <div
                style={{
                  marginTop: 18,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "7px 16px",
                  background: "var(--color-brand-50)",
                  border: "1px solid var(--color-brand-200)",
                  borderRadius: "var(--radius-full)",
                  fontSize: "var(--text-sm)",
                  color: "var(--color-brand-900)",
                  fontWeight: 600,
                }}
              >
                <CheckCircle size={15} /> Current plan: <strong>{dbUser.plan || "Free"}</strong>,{" "}
                <span className="tabular-nums">{dbUser.applicationsThisMonth || 0}</span> applications used this month
              </div>
            )}
          </div>
        </div>

        {lastInvoice && (
          <div className="page-container" style={{ paddingTop: 24 }}>
            <div
              style={{
                background: "var(--color-success-50)",
                border: "1px solid var(--color-success-200)",
                borderRadius: "var(--radius-lg)",
                padding: "20px 24px",
                maxWidth: 560,
                margin: "0 auto",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                <CheckCircle size={18} color="var(--color-success-700)" />
                <span style={{ fontWeight: 700, color: "var(--color-success-800)", fontSize: "var(--text-md)" }}>
                  Payment Successful: Invoice
                </span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: "var(--text-sm)", color: "var(--color-success-800)" }}>
                <div>
                  <strong>Invoice Ref:</strong> <span style={{ fontFamily: "var(--font-mono)" }}>{lastInvoice.ref}</span>
                </div>
                <div>
                  <strong>Transaction ID:</strong> <span style={{ fontFamily: "var(--font-mono)" }}>{lastInvoice.transactionId}</span>
                </div>
                <div>
                  <strong>Plan Activated:</strong> {lastInvoice.plan}
                </div>
              </div>
              <p style={{ fontSize: "var(--text-xs)", color: "var(--color-success-700)", marginTop: 8, marginBottom: 0 }}>
                A detailed invoice has been sent to your registered email.
              </p>
            </div>
          </div>
        )}

        <div className="page-container" style={{ paddingTop: 48, paddingBottom: 20 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 20 }} className="plans-grid">
            {plans.map((plan) => {
              const isCurrentPlan = (dbUser?.plan ?? "Free") === plan.name;
              const isDowngrade = planRank[plan.name] < currentPlanRank;
              const PlanIcon = plan.icon;

              return (
                <div
                  key={plan.name}
                  className="card"
                  style={{
                    borderRadius: "var(--radius-xl)",
                    border: isCurrentPlan
                      ? `2px solid ${plan.accent}`
                      : plan.popular
                        ? "2px solid var(--color-brand-700)"
                        : "1px solid var(--border-default)",
                    display: "flex",
                    flexDirection: "column",
                    position: "relative",
                  }}
                >
                  {(plan.tag || isCurrentPlan) && (
                    <div
                      style={{
                        position: "absolute",
                        top: -13,
                        left: "50%",
                        transform: "translateX(-50%)",
                        background: isCurrentPlan ? "var(--color-success-700)" : plan.accent,
                        color: "var(--color-on-primary)",
                        padding: "4px 14px",
                        borderRadius: "var(--radius-full)",
                        fontSize: "var(--text-xs)",
                        fontWeight: 700,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {isCurrentPlan ? "Your plan" : plan.tag}
                    </div>
                  )}

                  <div style={{ padding: "26px 22px 16px", borderBottom: "1px solid var(--border-subtle)", display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{ width: 44, height: 44, borderRadius: "var(--radius-md)", background: plan.accentLight, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <PlanIcon size={22} style={{ color: plan.accent }} />
                    </div>
                    <div>
                      <div style={{ fontSize: "var(--text-lg)", fontWeight: 800, color: "var(--color-neutral-950)" }}>
                        {plan.name}
                      </div>
                      <div style={{ fontSize: "var(--text-xs)", color: "var(--color-neutral-500)", fontWeight: 500 }}>
                        {plan.limits}
                      </div>
                    </div>
                  </div>

                  <div style={{ padding: "18px 22px 0" }}>
                    {plan.price === 0 ? (
                      <div style={{ fontSize: "var(--text-3xl)", fontWeight: 800, color: "var(--color-neutral-950)", lineHeight: 1 }}>
                        Free
                      </div>
                    ) : (
                      <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
                        <span style={{ fontSize: "var(--text-sm)", color: "var(--color-neutral-500)", fontWeight: 600 }}>₹</span>
                        <span className="tabular-nums" style={{ fontSize: "var(--text-3xl)", fontWeight: 800, color: "var(--color-neutral-950)", lineHeight: 1 }}>
                          {plan.price}
                        </span>
                        <span style={{ fontSize: "var(--text-xs)", color: "var(--color-neutral-500)", fontWeight: 500 }}>
                          /month
                        </span>
                      </div>
                    )}
                  </div>

                  <ul style={{ padding: "18px 22px", flex: 1, display: "flex", flexDirection: "column", gap: 10, margin: 0, listStyle: "none" }}>
                    {plan.features.map((feature, idx) => (
                      <li key={idx} style={{ display: "flex", alignItems: "flex-start", gap: 8, fontSize: "var(--text-sm)", color: "var(--color-neutral-700)" }}>
                        <Check size={15} style={{ color: plan.accent, marginTop: 3, flexShrink: 0 }} />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <div style={{ padding: "12px 22px 24px" }}>
                    {plan.price === 0 ? (
                      <button type="button" disabled className="btn btn-outline" style={{ width: "100%" }}>
                        Default plan
                      </button>
                    ) : isCurrentPlan ? (
                      <button
                        type="button"
                        disabled
                        className="btn"
                        style={{
                          width: "100%",
                          background: "var(--color-success-50)",
                          color: "var(--color-success-700)",
                          border: "1px solid var(--color-success-200)",
                        }}
                      >
                        Active plan
                      </button>
                    ) : isDowngrade ? (
                      <button type="button" disabled title="You cannot downgrade your plan" className="btn btn-outline" style={{ width: "100%" }}>
                        Not available
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleSubscribe(plan.name)}
                        disabled={dbLoading || Boolean(upgradingPlan)}
                        className={plan.name === "Gold" ? "btn btn-primary" : "btn btn-outline"}
                        style={{ width: "100%" }}
                      >
                        {dbLoading || upgradingPlan === plan.name ? "Loading…" : `Upgrade to ${plan.name}`}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <p style={{ textAlign: "center", fontSize: "var(--text-xs)", color: "var(--color-neutral-500)", marginTop: 32 }}>
            Monthly application limits reset on the 1st of every month. Payments processed via Razorpay.
          </p>
        </div>

        <div className="page-container" style={{ paddingTop: 28 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 20 }} className="guarantee-grid">
            {[
              { icon: <Shield size={20} />, title: "Secure payments", desc: "Transactions are encrypted and handled via Razorpay." },
              { icon: <CheckCircle size={20} />, title: "No lock-in", desc: "Monthly plans with transparent limits and clear billing." },
              { icon: <Zap size={20} />, title: "Instant activation", desc: "Your plan tier and ATS resume access apply immediately." },
            ].map((item) => (
              <div key={item.title} className="card" style={{ padding: "22px", display: "flex", alignItems: "flex-start", gap: 14 }}>
                <div style={{ width: 42, height: 42, borderRadius: "var(--radius-md)", background: "var(--color-brand-50)", border: "1px solid var(--color-brand-200)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--color-brand-700)", flexShrink: 0 }}>
                  {item.icon}
                </div>
                <div>
                  <div style={{ fontSize: "var(--text-sm)", fontWeight: 700, color: "var(--color-neutral-950)", marginBottom: 4 }}>
                    {item.title}
                  </div>
                  <div style={{ fontSize: "var(--text-xs)", color: "var(--color-neutral-600)", lineHeight: 1.6 }}>
                    {item.desc}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      <Footer />

      <style>{`
        @media (max-width: 960px) {
          .plans-grid { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
          .guarantee-grid { grid-template-columns: minmax(0, 1fr) !important; }
        }
        @media (max-width: 600px) {
          .plans-grid { grid-template-columns: minmax(0, 1fr) !important; }
        }
      `}</style>
    </>
  );
}
