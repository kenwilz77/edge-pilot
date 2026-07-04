import { useState, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/pricing")({
 component: Pricing,
});

/* ─── Navigation ─── */
function Nav() {
 const [scrolled, setScrolled] = useState(false);
 const [mobileOpen, setMobileOpen] = useState(false);

 useEffect(() => {
 const handler = () => setScrolled(window.scrollY > 10);
 window.addEventListener("scroll", handler, { passive: true });
 return () => window.removeEventListener("scroll", handler);
 }, []);

 return (
 <header
 className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
 scrolled
 ? "border-b border-slate-200/80 bg-white/90 backdrop-blur-xl"
 : "bg-transparent"
 }`}
 >
 <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
 <Link to="/" className="flex items-center gap-2.5">
 <svg className="h-8 w-8" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
 <defs>
 <linearGradient id="logo-grad-p" x1="0" y1="0" x2="32" y2="32">
 <stop offset="0%" stopColor="#2563eb" />
 <stop offset="50%" stopColor="#7c3aed" />
 <stop offset="100%" stopColor="#f59e0b" />
 </linearGradient>
 </defs>
 <path d="M16 2L4 8v7c0 8.5 5.5 16.5 12 19 6.5-2.5 12-10.5 12-19V8L16 2z" fill="url(#logo-grad-p)" fillOpacity="0.12" stroke="url(#logo-grad-p)" strokeWidth="1.5" strokeLinejoin="round" />
 <path d="M10 16l4-5 4 5-2 3h-4l-2-3z" fill="url(#logo-grad-p)" fillOpacity="0.6" />
 <path d="M13 22l3 2 3-2" stroke="url(#logo-grad-p)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
 <circle cx="16" cy="17" r="1.5" fill="url(#logo-grad-p)" />
 </svg>
 <span className="text-lg font-bold tracking-tight text-slate-900">
 Edge<span className="text-brand-500">Pilot</span>
 </span>
 </Link>

 <nav className="hidden items-center gap-1 md:flex">
 <Link to="/" className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100">Home</Link>
 <Link to="/features" className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100">Features</Link>
 <Link to="/pricing" className="rounded-lg px-4 py-2 text-sm font-medium text-brand-600 transition-colors hover:bg-brand-50:bg-brand-900/30">Pricing</Link>
 <Link to="/#cta" className="btn-primary ml-2 text-sm">Get Started</Link>
 </nav>

 <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden" aria-label="Menu">
 <svg className="h-6 w-6 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
 {mobileOpen ? (
 <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
 ) : (
 <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
 )}
 </svg>
 </button>
 </div>
 {mobileOpen && (
 <div className="border-t border-slate-200 bg-white px-4 pb-4 pt-2 md:hidden">
 <nav className="flex flex-col gap-1">
 <Link to="/" className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100" onClick={() => setMobileOpen(false)}>Home</Link>
 <Link to="/features" className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100" onClick={() => setMobileOpen(false)}>Features</Link>
 <Link to="/pricing" className="rounded-lg px-4 py-2 text-sm font-medium text-brand-600 hover:bg-brand-50:bg-brand-900/30" onClick={() => setMobileOpen(false)}>Pricing</Link>
 <Link to="/#cta" className="btn-primary mt-2 justify-center text-sm" onClick={() => setMobileOpen(false)}>Get Started</Link>
 </nav>
 </div>
 )}
 </header>
 );
}

/* ─── Plan data ─── */
interface Plan {
 name: string;
 desc: string;
 price: number;
 period: string;
 popular?: boolean;
 features: string[];
 cta: string;
 highlight?: boolean;
}

const plans: Plan[] = [
 {
 name: "Basic",
 desc: "For solo wholesalers or agents starting out",
 price: 50,
 period: "per month",
 features: [
 "Single user",
 "Unlimited auto-dialing",
 "1,000 SMS/email per month",
 "Basic lead scoring",
 "Standard call recording",
 "Email support",
 ],
 cta: "Start Free Trial",
 },
 {
 name: "Pro",
 desc: "For growing teams scaling their deal flow",
 price: 200,
 period: "per month",
 popular: true,
 features: [
 "Up to 3 team members",
 "Unlimited blasts & dialing",
 "5,000 SMS/email per month",
 "Power dialer included",
 "API integration",
 "Priority support",
 ],
 cta: "Start Free Trial",
 highlight: true,
 },
 {
 name: "Combo",
 desc: "Both modes in one powerful account",
 price: 150,
 period: "per month",
 features: [
 "Single user",
 "Wholesaler + Agent modes",
 "2,000 SMS/email per month",
 "Unlimited auto-dialing",
 "Smart lead scoring",
 "Standard support",
 ],
 cta: "Start Free Trial",
 },
 {
 name: "Combo Pro",
 desc: "Ultimate power for serious deal makers",
 price: 300,
 period: "per month",
 features: [
 "Up to 5 team members",
 "Wholesaler + Agent modes",
 "Unlimited SMS/email",
 "Power dialer included",
 "API + webhooks + Zapier",
 "Priority support + onboarding",
 ],
 cta: "Start Free Trial",
 highlight: true,
 },
];

/* ─── Add-ons for comparison table ─── */
const addOns = [
 { name: "Extra team member", price: "+$30/mo each", includes: false },
 { name: "Power dialer add-on", price: "+$50/mo", includes: true },
 { name: "Additional SMS batch (5K)", price: "+$20/mo", includes: false },
];

/* ─── Pricing Page ─── */
function Pricing() {
 return (
 <>
 <Nav />

 <main className="pt-16">
 {/* Hero */}
 <section className="relative overflow-hidden py-20 sm:py-28">
 <div className="pointer-events-none absolute inset-0 overflow-hidden">
 <div className="absolute -top-40 -right-40 h-96 w-96 rounded-full bg-brand-500/10 blur-3xl" />
 <div className="absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-accent-500/10 blur-3xl" />
 </div>

 <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
 <span className="mb-4 inline-block rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-brand-600">
 Pricing
 </span>
 <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
 Simple, Transparent{" "}
 <span className="gradient-text">Pricing</span>
 </h1>
 <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600">
 Start small and scale as you grow. No hidden fees, no surprise charges. All plans include a 14-day free trial.
 </p>
 </div>
 </section>

 {/* Pricing Cards */}
 <section className="pb-16 sm:pb-20">
 <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
 <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
 {plans.map((plan) => (
 <div
 key={plan.name}
 className={`pricing-card flex flex-col ${
 plan.highlight
 ? "border-brand-500 ring-2 ring-brand-500/20 bg-gradient-to-b from-brand-50/50 to-white"
 : ""
 }`}
 >
 {plan.popular && (
 <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-brand-500 px-4 py-1 text-xs font-semibold text-white shadow-lg">
 Most Popular
 </div>
 )}

 <div>
 <h3 className="text-lg font-semibold text-slate-900">{plan.name}</h3>
 <p className="mt-1 text-sm text-slate-500">{plan.desc}</p>
 <div className="mt-6">
 <span className="text-4xl font-extrabold text-slate-900">${plan.price}</span>
 <span className="ml-1 text-sm text-slate-400">/{plan.period}</span>
 </div>
 </div>

 <ul className="mt-6 flex-1 space-y-3 text-sm">
 {plan.features.map((feature) => (
 <li key={feature} className="flex items-center gap-2 text-slate-600">
 <svg className="h-4 w-4 shrink-0 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
 <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
 </svg>
 {feature}
 </li>
 ))}
 </ul>

 <Link
 to="/#cta"
 className={`mt-8 flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold transition-all duration-200 active:scale-[0.98] ${
 plan.highlight
 ? "bg-brand-500 text-white hover:bg-brand-600"
 : "border border-slate-300 text-slate-700 hover:bg-slate-50"
 }`}
 >
 {plan.cta}
 <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
 <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
 </svg>
 </Link>
 </div>
 ))}
 </div>
 </div>
 </section>

 {/* Add-ons */}
 <section className="border-t border-slate-200 bg-slate-50 py-16">
 <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
 <div className="text-center">
 <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">Add-Ons</h2>
 <p className="mt-2 text-slate-500">Extend your plan with optional upgrades</p>
 </div>

 <div className="mt-10 grid gap-4 sm:grid-cols-3">
 {addOns.map((addon) => (
 <div key={addon.name} className="rounded-xl border border-slate-200 bg-white p-5 text-center">
 <h3 className="text-sm font-semibold text-slate-900">{addon.name}</h3>
 <p className="mt-1 text-lg font-bold text-brand-500">{addon.price}</p>
 {addon.includes && (
 <span className="mt-1 inline-block text-xs text-green-500">Included in Pro & Combo Pro</span>
 )}
 </div>
 ))}
 </div>
 </div>
 </section>

 {/* Feature Comparison Table */}
 <section className="py-16 sm:py-20">
 <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
 <div className="text-center">
 <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">Full Feature Comparison</h2>
 <p className="mt-2 text-slate-500">See exactly what each plan includes</p>
 </div>

 <div className="mt-10 overflow-x-auto">
 <table className="w-full min-w-[640px] border-collapse text-sm">
 <thead>
 <tr className="border-b border-slate-200">
 <th className="py-4 pr-6 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Feature</th>
 <th className="p-4 text-center text-xs font-semibold uppercase tracking-wider text-slate-500">Basic</th>
 <th className="p-4 text-center text-xs font-semibold uppercase tracking-wider text-brand-600">Pro</th>
 <th className="p-4 text-center text-xs font-semibold uppercase tracking-wider text-slate-500">Combo</th>
 <th className="p-4 text-center text-xs font-semibold uppercase tracking-wider text-brand-600">Combo Pro</th>
 </tr>
 </thead>
 <tbody>
 {[
 { feature: "Price", basic: "$50/mo", pro: "$200/mo", combo: "$150/mo", comboPro: "$300/mo", highlight: false },
 { feature: "Users", basic: "1", pro: "3", combo: "1", comboPro: "5", highlight: false },
 { feature: "Wholesaler Mode", basic: "✓", pro: "✓", combo: "✓", comboPro: "✓", highlight: false },
 { feature: "Agent Mode", basic: "—", pro: "—", combo: "✓", comboPro: "✓", highlight: false },
 { feature: "AI Auto-Dialer", basic: "✓", pro: "✓", combo: "✓", comboPro: "✓", highlight: true },
 { feature: "Conversational AI", basic: "✓", pro: "✓", combo: "✓", comboPro: "✓", highlight: false },
 { feature: "Unlimited Auto-Dialing", basic: "✓", pro: "✓", combo: "✓", comboPro: "✓", highlight: false },
 { feature: "Unlimited Blasts", basic: "—", pro: "✓", combo: "—", comboPro: "✓", highlight: false },
 { feature: "Power Dialer", basic: "—", pro: "✓", combo: "—", comboPro: "✓", highlight: true },
 { feature: "SMS/Email Monthly", basic: "1,000", pro: "5,000", combo: "2,000", comboPro: "Unlimited", highlight: false },
 { feature: "Smart Lead Scoring", basic: "Basic", pro: "Advanced", combo: "Advanced", comboPro: "AI-Powered", highlight: false },
 { feature: "Auto Contract Generation", basic: "✓", pro: "✓", combo: "✓", comboPro: "✓", highlight: false },
 { feature: "Investor Matching", basic: "—", pro: "✓", combo: "✓", comboPro: "✓", highlight: false },
 { feature: "Commission Automation", basic: "—", pro: "✓", combo: "✓", comboPro: "✓", highlight: false },
 { feature: "Closing Team Sync", basic: "—", pro: "—", combo: "—", comboPro: "✓", highlight: false },
 { feature: "API Integration", basic: "—", pro: "✓", combo: "—", comboPro: "✓", highlight: true },
 { feature: "Webhooks & Zapier", basic: "—", pro: "—", combo: "—", comboPro: "✓", highlight: false },
 { feature: "Digital Signatures", basic: "✓", pro: "✓", combo: "✓", comboPro: "✓", highlight: false },
 { feature: "Deal Pipeline (Kanban)", basic: "✓", pro: "✓", combo: "✓", comboPro: "✓", highlight: false },
 { feature: "Auto Follow-Ups", basic: "Basic", pro: "Advanced", combo: "Advanced", comboPro: "AI-Powered", highlight: false },
 { feature: "Call Recording & Transcription", basic: "✓", pro: "✓", combo: "✓", comboPro: "✓", highlight: false },
 { feature: "Dashboard Analytics", basic: "✓", pro: "Advanced", combo: "Advanced", comboPro: "Real-time", highlight: false },
 { feature: "Multi-Channel Outreach", basic: "SMS only", pro: "SMS + Email", combo: "SMS + Email", comboPro: "SMS + Email + Voice", highlight: false },
 { feature: "List Management", basic: "✓", pro: "✓", combo: "✓", comboPro: "✓", highlight: false },
 { feature: "Support", basic: "Email", pro: "Priority", combo: "Standard", comboPro: "Priority + Onboarding", highlight: false },
 ].map((row, i) => (
 <tr
 key={row.feature}
 className={`border-b border-slate-100 transition-colors hover:bg-slate-50/50 ${
 row.highlight ? "bg-brand-50/30" : ""
 }`}
 >
 <td className="py-3 pr-6 text-left font-medium text-slate-900">{row.feature}</td>
 <td className={`p-3 text-center ${row.basic === "✓" ? "text-green-500" : "text-slate-400"}`}>
 {row.basic === "✓" ? (
 <svg className="mx-auto h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
 <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
 </svg>
 ) : row.basic === "—" ? (
 <span className="text-slate-300">—</span>
 ) : (
 <span className="text-xs font-medium">{row.basic}</span>
 )}
 </td>
 <td className={`p-3 text-center ${row.pro === "✓" ? "text-green-500" : "text-slate-400"}`}>
 {row.pro === "✓" ? (
 <svg className="mx-auto h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
 <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
 </svg>
 ) : row.pro === "—" ? (
 <span className="text-slate-300">—</span>
 ) : (
 <span className="text-xs font-medium">{row.pro}</span>
 )}
 </td>
 <td className={`p-3 text-center ${row.combo === "✓" ? "text-green-500" : "text-slate-400"}`}>
 {row.combo === "✓" ? (
 <svg className="mx-auto h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
 <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
 </svg>
 ) : row.combo === "—" ? (
 <span className="text-slate-300">—</span>
 ) : (
 <span className="text-xs font-medium">{row.combo}</span>
 )}
 </td>
 <td className={`p-3 text-center ${row.comboPro === "✓" ? "text-green-500" : "text-slate-400"}`}>
 {row.comboPro === "✓" ? (
 <svg className="mx-auto h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
 <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
 </svg>
 ) : row.comboPro === "—" ? (
 <span className="text-slate-300">—</span>
 ) : (
 <span className="text-xs font-medium">{row.comboPro}</span>
 )}
 </td>
 </tr>
 ))}
 </tbody>
 </table>
 </div>
 </div>
 </section>

 {/* CTA */}
 <section className="relative overflow-hidden border-t border-slate-200 bg-slate-50 py-20">
 <div className="absolute inset-0 gradient-bg opacity-5" />
 <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
 <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
 Not Sure Which Plan?
 </h2>
 <p className="mx-auto mt-4 max-w-xl text-lg text-slate-600">
 Every plan includes a 14-day free trial. Start with any plan and upgrade or downgrade anytime.
 </p>
 <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
 <Link to="/#cta" className="btn-primary text-base">
 Start Free Trial
 <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
 <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
 </svg>
 </Link>
 <Link to="/features" className="btn-ghost text-base">
 Explore Features
 </Link>
 </div>
 </div>
 </section>
 </main>

 {/* Footer */}
 <footer className="border-t border-slate-200 bg-white py-12">
 <div className="mx-auto max-w-7xl px-4 text-center text-sm text-slate-400 sm:px-6 lg:px-8">
 <p>&copy; {new Date().getFullYear()} Edge Pilot. All rights reserved.</p>
 <div className="mt-2 flex justify-center gap-4">
 <Link to="/" className="hover:text-brand-500 transition-colors">Home</Link>
 <Link to="/features" className="hover:text-brand-500 transition-colors">Features</Link>
 <Link to="/pricing" className="hover:text-brand-500 transition-colors">Pricing</Link>
 </div>
 </div>
 </footer>
 </>
 );
}

export default Pricing;