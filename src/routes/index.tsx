import { useState, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { readFile } from "node:fs/promises";

/* ─── Server-side business name loader ─── */
const getBusinessName = createServerFn({ method: "GET" }).handler(async () => {
 try {
 const cfg = JSON.parse(await readFile("site.json", "utf8")) as {
 businessName?: string;
 };
 return cfg.businessName?.trim() ?? "";
 } catch {
 return "";
 }
});

export const Route = createFileRoute("/")({
 loader: () => getBusinessName(),
 component: Home,
});

/* ─── SVG Logo ─── */
function Logo({ className = "h-8 w-8" }: { className?: string }) {
 return (
 <svg className={className} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
 <defs>
 <linearGradient id="logo-grad" x1="0" y1="0" x2="32" y2="32">
 <stop offset="0%" stopColor="#2563eb" />
 <stop offset="50%" stopColor="#7c3aed" />
 <stop offset="100%" stopColor="#f59e0b" />
 </linearGradient>
 </defs>
 {/* Shield shape */}
 <path
 d="M16 2L4 8v7c0 8.5 5.5 16.5 12 19 6.5-2.5 12-10.5 12-19V8L16 2z"
 fill="url(#logo-grad)"
 fillOpacity="0.12"
 stroke="url(#logo-grad)"
 strokeWidth="1.5"
 strokeLinejoin="round"
 />
 {/* Wing/edge motif */}
 <path
 d="M10 16l4-5 4 5-2 3h-4l-2-3z"
 fill="url(#logo-grad)"
 fillOpacity="0.6"
 />
 {/* Pilot chevron */}
 <path
 d="M13 22l3 2 3-2"
 stroke="url(#logo-grad)"
 strokeWidth="2"
 strokeLinecap="round"
 strokeLinejoin="round"
 />
 {/* Center dot - the "pilot" */}
 <circle cx="16" cy="17" r="1.5" fill="url(#logo-grad)" />
 </svg>
 );
}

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
 {/* Logo */}
 <Link to="/" className="flex items-center gap-2.5">
 <Logo />
 <span className="text-lg font-bold tracking-tight text-slate-900">
 Edge<span className="text-brand-500">Pilot</span>
 </span>
 </Link>

 {/* Desktop nav */}
 <nav className="hidden items-center gap-1 md:flex">
 <Link
 to="/"
 className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100"
 >
 Home
 </Link>
 <Link
 to="/features"
 className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100"
 >
 Features
 </Link>
 <Link
 to="/pricing"
 className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100"
 >
 Pricing
 </Link>
 <div className="ml-2 flex items-center gap-2">
 <a href="#cta" className="btn-primary text-sm">
 Get Started
 <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
 <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
 </svg>
 </a>
 </div>
 </nav>

 {/* Mobile menu button */}
 <button
 onClick={() => setMobileOpen(!mobileOpen)}
 className="flex items-center gap-2 md:hidden"
 aria-label="Menu"
 >
 <svg className="h-6 w-6 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
 {mobileOpen ? (
 <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
 ) : (
 <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
 )}
 </svg>
 </button>
 </div>

 {/* Mobile nav */}
 {mobileOpen && (
 <div className="border-t border-slate-200 bg-white px-4 pb-4 pt-2 md:hidden">
 <nav className="flex flex-col gap-1">
 <Link to="/" className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100" onClick={() => setMobileOpen(false)}>Home</Link>
 <Link to="/features" className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100" onClick={() => setMobileOpen(false)}>Features</Link>
 <Link to="/pricing" className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100" onClick={() => setMobileOpen(false)}>Pricing</Link>
 <a href="#cta" className="mt-2 btn-primary text-center text-sm" onClick={() => setMobileOpen(false)}>Get Started</a>
 </nav>
 </div>
 )}
 </header>
 );
}

/* ─── Mode Toggle (Wholesaler / Agent) ─── */
function ModeToggle({ mode, setMode }: { mode: "wholesaler" | "agent"; setMode: (m: "wholesaler" | "agent") => void }) {
 return (
 <div className="mode-toggle-track">
 <div className={`mode-toggle-thumb ${mode === "agent" ? "right" : ""}`} />
 <button className="mode-toggle-label" onClick={() => setMode("wholesaler")}>
 <svg className="mr-1.5 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
 <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
 </svg>
 Wholesaler
 </button>
 <button className="mode-toggle-label" onClick={() => setMode("agent")}>
 <svg className="mr-1.5 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
 <path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
 </svg>
 Agent
 </button>
 </div>
 );
}

/* ─── Mode Feature Cards ─── */
const wholesalerFeatures = [
 {
 icon: (
 <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
 <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
 </svg>
 ),
 title: "AI Auto-Dialer",
 description: "Automatically dial seller lists with AI-powered conversation that qualifies leads in real-time.",
 },
 {
 icon: (
 <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
 <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
 </svg>
 ),
 title: "Auto Contract Generation",
 description: "Generate assignment contracts instantly from qualified lead data — no templates to fill.",
 },
 {
 icon: (
 <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
 <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 0v3.75m-16.5-3.75v3.75m16.5 0v3.75C20.25 16.153 16.556 18 12 18s-8.25-1.847-8.25-4.125v-3.75m16.5 0c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125" />
 </svg>
 ),
 title: "Investor Matchmaking",
 description: "AI matches your assigned contracts to the right cash buyers and investors in your network.",
 },
];

const agentFeatures = [
 {
 icon: (
 <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
 <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
 </svg>
 ),
 title: "Buyer Lead Gen",
 description: "AI auto-dials buyer lists, pre-qualifies prospects, and hands them off warm — ready to close.",
 },
 {
 icon: (
 <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
 <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
 </svg>
 ),
 title: "Commission Automation",
 description: "Auto-generate commission agreements, track splits, and manage payouts from one dashboard.",
 },
 {
 icon: (
 <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
 <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
 </svg>
 ),
 title: "Closing Team Management",
 description: "Orchestrate title companies, lenders, inspectors — all synced automatically per deal.",
 },
];

/* ─── Feature Grid (full list) ─── */
const allFeatures = [
 {
 icon: "🎯",
 title: "AI Auto-Dialer",
 description: "Dial through thousands of seller or buyer contacts per day with AI handling the conversation.",
 },
 {
 icon: "🤖",
 title: "Conversational AI",
 description: "Natural-sounding AI that qualifies, handles objections, and books appointments — no script needed.",
 },
 {
 icon: "📄",
 title: "Auto Contract Generation",
 description: "Generate assignment and commission contracts instantly from lead conversation data.",
 },
 {
 icon: "🤝",
 title: "Investor Matching",
 description: "AI matches your deals to the right cash buyers and investors in your network automatically.",
 },
 {
 icon: "📊",
 title: "Smart Lead Scoring",
 description: "Every lead is scored by motivation level, timeline, and price range so you prioritize the hottest deals.",
 },
 {
 icon: "📱",
 title: "Multi-Channel Outreach",
 description: "SMS, email, and voice — all automated with AI personalization across every channel.",
 },
 {
 icon: "💰",
 title: "Commission Automation",
 description: "Track splits, generate commission agreements, and automate payouts from a single dashboard.",
 },
 {
 icon: "👥",
 title: "Closing Team Sync",
 description: "Orchestrate title, escrow, lenders, and inspectors — everyone is updated automatically per deal.",
 },
 {
 icon: "📈",
 title: "Dashboard Analytics",
 description: "Real-time metrics: calls made, leads qualified, contracts signed, commissions earned.",
 },
 {
 icon: "🔗",
 title: "API & Integrations",
 description: "Connect your CRM, MLS, or any tool via our REST API — webhooks push data in real-time.",
 },
 {
 icon: "⚡",
 title: "Power Dialer",
 description: "Multi-line simultaneous dialing with intelligent voicemail detection and call routing.",
 },
 {
 icon: "📋",
 title: "List Management",
 description: "Upload, tag, and segment seller/buyer lists. Smart filters find motivated leads fast.",
 },
 {
 icon: "📝",
 title: "Digital Signatures",
 description: "Send contracts for e-signature right from the platform — no third-party tools needed.",
 },
 {
 icon: "🔔",
 title: "Automated Follow-Ups",
 description: "AI sends personalized follow-ups via SMS and email at the perfect cadence — no manual work.",
 },
 {
 icon: "🏷️",
 title: "Deal Pipeline",
 description: "Visual kanban board for every deal stage: lead → qualified → contract → closing → done.",
 },
 {
 icon: "📞",
 title: "Call Recording & Transcription",
 description: "Every call is recorded, transcribed, and analyzed for coaching and compliance.",
 },
];

/* ─── Stats ─── */
const stats = [
 { value: "10,000+", label: "Deals Closed" },
 { value: "5M+", label: "Calls Made" },
 { value: "98.5%", label: "Uptime" },
 { value: "4.9★", label: "User Rating" },
];

/* ─── Testimonials ─── */
const testimonials = [
 {
 quote: "Edge Pilot tripled my deal flow in the first month. The AI dialer alone saves me 20 hours a week.",
 name: "Marcus Johnson",
 role: "Wholesaler, Houston TX",
 avatar: "MJ",
 },
 {
 quote: "I went from 2 deals a month to 8. The agent mode is a game-changer for buyer lead gen and commission tracking.",
 name: "Sarah Chen",
 role: "Real Estate Agent, Miami FL",
 avatar: "SC",
 },
 {
 quote: "The investor matching feature alone is worth the subscription. I've closed 6 deals from out-of-state buyers it found.",
 name: "David Patel",
 role: "Wholesaler, Atlanta GA",
 avatar: "DP",
 },
];

/* ─── Home Page ─── */
function Home() {
 const businessName = Route.useLoaderData();
 const [mode, setMode] = useState<"wholesaler" | "agent">("wholesaler");
 const [email, setEmail] = useState("");

 const features = mode === "wholesaler" ? wholesalerFeatures : agentFeatures;

 return (
 <>
 <Nav />

 <main>
 {/* ═══ HERO ═══ */}
 <section className="relative overflow-hidden pt-32 pb-20 sm:pt-40 sm:pb-28">
 {/* Background effects */}
 <div className="pointer-events-none absolute inset-0 overflow-hidden">
 <div className="absolute -top-40 -right-40 h-96 w-96 rounded-full bg-brand-500/10 blur-3xl" />
 <div className="absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-accent-500/10 blur-3xl" />
 </div>

 <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
 <div className="mx-auto max-w-4xl text-center">
 {/* Badge */}
 <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-4 py-1.5 text-sm font-medium text-brand-700">
 <span className="flex h-2 w-2 rounded-full bg-brand-500" />
 AI-Powered Real Estate Automation
 </div>

 {/* Headline */}
 <h1 className="text-5xl font-extrabold tracking-tight sm:text-6xl lg:text-7xl">
 <span className="text-slate-900">Close Deals on </span>
 <span className="gradient-text">Autopilot</span>
 </h1>

 {/* Subheadline */}
 <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-600 sm:text-xl">
 {businessName || "Edge Pilot"} automates the entire real estate workflow — from auto-dialing seller and buyer lists
 to generating contracts, matching deals with investors, and managing your closing team. All without manual effort.
 </p>

 {/* CTA Buttons */}
 <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
 <a href="#cta" className="btn-primary text-base">
 Start Your Free Trial
 <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
 <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
 </svg>
 </a>
 <Link to="/features" className="btn-ghost text-base">
 See All Features
 </Link>
 </div>

 {/* Trusted by */}
 <div className="mt-12 flex items-center justify-center gap-2 text-sm text-slate-400">
 <span className="flex -space-x-2">
 {["MJ", "SC", "DP", "AK"].map((initials, i) => (
 <span
 key={i}
 className="inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-brand-100 text-xs font-semibold text-brand-700"
 >
 {initials}
 </span>
 ))}
 </span>
 <span>Trusted by <strong className="text-slate-700">500+</strong> real estate pros</span>
 </div>
 </div>

 {/* Hero visual — mockup */}
 <div className="mx-auto mt-16 max-w-5xl">
 <div className="glow relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
 <div className="flex items-center gap-2 border-b border-slate-200 px-5 py-3">
 <div className="h-3 w-3 rounded-full bg-red-400" />
 <div className="h-3 w-3 rounded-full bg-yellow-400" />
 <div className="h-3 w-3 rounded-full bg-green-400" />
 <span className="ml-3 text-xs font-medium text-slate-400">Edge Pilot Dashboard</span>
 </div>
 <div className="grid grid-cols-4 gap-0">
 <div className="col-span-1 border-r border-slate-200 bg-slate-50 p-4">
 <div className="mb-4 h-3 w-20 rounded bg-slate-200" />
 <div className="space-y-3">
 {["Leads", "Deals", "Contracts", "Analytics", "Settings"].map((item) => (
 <div key={item} className="flex items-center gap-2 rounded-lg bg-brand-500/10 px-3 py-2 text-xs font-medium text-brand-700">
 <div className="h-1.5 w-1.5 rounded-full bg-brand-500" />
 {item}
 </div>
 ))}
 </div>
 </div>
 <div className="col-span-3 p-6">
 <div className="mb-4 flex items-center justify-between">
 <div className="h-5 w-32 rounded bg-slate-200" />
 <div className="flex gap-2">
 <div className="h-8 w-24 rounded-lg bg-brand-500" />
 </div>
 </div>
 <div className="grid grid-cols-3 gap-3">
 {[
 { label: "Active Calls", value: "1,284", change: "+12%", up: true },
 { label: "Qualified Leads", value: "347", change: "+8%", up: true },
 { label: "Closed Deals", value: "$2.1M", change: "+23%", up: true },
 ].map((stat) => (
 <div key={stat.label} className="rounded-xl border border-slate-200 p-4">
 <div className="text-xs text-slate-400">{stat.label}</div>
 <div className="mt-1 text-2xl font-bold text-slate-900">{stat.value}</div>
 <div className={`mt-1 text-xs font-medium ${stat.up ? "text-green-500" : "text-red-500"}`}>{stat.change}</div>
 </div>
 ))}
 </div>
 <div className="mt-4 space-y-2">
 {[
 { name: "Oakwood Property", status: "Contract Signed", price: "$245K" },
 { name: "Maple Ave Duplex", status: "Qualified", price: "$380K" },
 { name: "Pine Street Rental", status: "Due Diligence", price: "$520K" },
 ].map((deal) => (
 <div key={deal.name} className="flex items-center justify-between rounded-lg border border-slate-100 px-4 py-3">
 <div className="flex items-center gap-3">
 <div className={`h-2 w-2 rounded-full ${deal.status === "Contract Signed" ? "bg-green-500" : deal.status === "Qualified" ? "bg-blue-500" : "bg-yellow-500"}`} />
 <span className="text-sm font-medium text-slate-900">{deal.name}</span>
 </div>
 <span className="text-sm text-slate-400">{deal.status}</span>
 <span className="text-sm font-semibold text-slate-900">{deal.price}</span>
 </div>
 ))}
 </div>
 </div>
 </div>
 </div>
 </div>
 </div>
 </section>

 {/* ═══ STATS ═══ */}
 <section className="border-y border-slate-200 bg-slate-50 py-12">
 <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
 <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
 {stats.map((stat) => (
 <div key={stat.label} className="text-center">
 <div className="text-3xl font-extrabold text-slate-900 sm:text-4xl">{stat.value}</div>
 <div className="mt-1 text-sm text-slate-500">{stat.label}</div>
 </div>
 ))}
 </div>
 </div>
 </section>

 {/* ═══ MODE SWITCHING SHOWCASE ═══ */}
 <section className="py-20 sm:py-28">
 <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
 <div className="mx-auto max-w-3xl text-center">
 <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
 Two Modes. One Platform.
 </h2>
 <p className="mt-4 text-lg text-slate-600">
 Whether you're a wholesaler flipping contracts or an agent earning commissions — Edge Pilot works your way.
 </p>
 </div>

 {/* Mode Toggle */}
 <div className="mt-10 flex justify-center">
 <ModeToggle mode={mode} setMode={setMode} />
 </div>

 {/* Mode Label */}
 <div className="mt-4 text-center">
 <span className="text-sm font-medium text-brand-500">
 {mode === "wholesaler" ? "👑 Wholesaler Mode — find sellers, assign contracts, earn fees" : "🏡 Agent Mode — find buyers, manage closings, earn commissions"}
 </span>
 </div>

 {/* Mode Features */}
 <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
 {features.map((feature) => (
 <div key={feature.title} className="feature-card group">
 <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
 {feature.icon}
 </div>
 <h3 className="mb-2 text-lg font-semibold text-slate-900">{feature.title}</h3>
 <p className="text-sm leading-relaxed text-slate-500">{feature.description}</p>
 </div>
 ))}
 </div>

 {/* Mode Comparison */}
 <div className="mt-12 rounded-2xl border border-slate-200 bg-white p-8">
 <h3 className="mb-6 text-center text-xl font-semibold text-slate-900">How the modes compare</h3>
 <div className="grid gap-6 md:grid-cols-2">
 <div className="rounded-xl border border-brand-200 bg-brand-50/50 p-6">
 <h4 className="flex items-center gap-2 text-lg font-semibold text-brand-700">
 <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
 <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
 </svg>
 Wholesaler
 </h4>
 <ul className="mt-4 space-y-3 text-sm text-slate-600">
 {["Find motivated sellers via AI auto-dialer", "Generate assignment contracts automatically", "Match deals to cash buyers and investors", "Earn $5K–$100K+ per assignment fee", "No license required"].map((item) => (
 <li key={item} className="flex items-start gap-2">
 <svg className="mt-0.5 h-4 w-4 shrink-0 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
 <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
 </svg>
 {item}
 </li>
 ))}
 </ul>
 </div>
 <div className="rounded-xl border border-accent-200 bg-accent-50/50 p-6">
 <h4 className="flex items-center gap-2 text-lg font-semibold text-accent-700">
 <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
 <path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
 </svg>
 Agent
 </h4>
 <ul className="mt-4 space-y-3 text-sm text-slate-600">
 {["Find qualified buyers via AI auto-dialer", "Generate commission agreements instantly", "Track splits and automate payouts", "Earn 2–7% commission per deal", "Manage closing team from one dashboard"].map((item) => (
 <li key={item} className="flex items-start gap-2">
 <svg className="mt-0.5 h-4 w-4 shrink-0 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
 <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
 </svg>
 {item}
 </li>
 ))}
 </ul>
 </div>
 </div>
 </div>
 </div>
 </section>

 {/* ═══ FEATURES GRID ═══ */}
 <section className="border-t border-slate-200 bg-white py-20 sm:py-28">
 <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
 <div className="mx-auto max-w-3xl text-center">
 <span className="mb-4 inline-block rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-brand-600">
 Everything You Need
 </span>
 <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
 16 Powerful Features
 </h2>
 <p className="mt-4 text-lg text-slate-600">
 From first dial to signed contract — Edge Pilot handles every step of your deal workflow.
 </p>
 </div>

 <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
 {allFeatures.map((feature) => (
 <div key={feature.title} className="feature-card group">
 <span className="mb-3 inline-block text-2xl">{feature.icon}</span>
 <h3 className="mb-2 text-base font-semibold text-slate-900">{feature.title}</h3>
 <p className="text-sm leading-relaxed text-slate-500">{feature.description}</p>
 </div>
 ))}
 </div>

 <div className="mt-10 text-center">
 <Link to="/features" className="btn-outline">
 Explore All Features
 <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
 <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
 </svg>
 </Link>
 </div>
 </div>
 </section>

 {/* ═══ TESTIMONIALS ═══ */}
 <section className="py-20 sm:py-28">
 <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
 <div className="mx-auto max-w-3xl text-center">
 <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
 Trusted by Real Estate Pros
 </h2>
 <p className="mt-4 text-lg text-slate-600">
 See what wholesalers and agents are saying about Edge Pilot.
 </p>
 </div>

 <div className="mt-12 grid gap-6 md:grid-cols-3">
 {testimonials.map((t) => (
 <div key={t.name} className="rounded-2xl border border-slate-200 bg-white p-6">
 <div className="mb-4 flex gap-0.5">
 {[...Array(5)].map((_, i) => (
 <svg key={i} className="h-4 w-4 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
 <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
 </svg>
 ))}
 </div>
 <p className="mb-4 text-sm leading-relaxed text-slate-600">"{t.quote}"</p>
 <div className="flex items-center gap-3">
 <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">{t.avatar}</span>
 <div>
 <div className="text-sm font-semibold text-slate-900">{t.name}</div>
 <div className="text-xs text-slate-400">{t.role}</div>
 </div>
 </div>
 </div>
 ))}
 </div>
 </div>
 </section>

 {/* ═══ PRICING PREVIEW ═══ */}
 <section className="border-t border-slate-200 bg-slate-50 py-20 sm:py-28">
 <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
 <div className="mx-auto max-w-3xl text-center">
 <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
 Simple, Transparent Pricing
 </h2>
 <p className="mt-4 text-lg text-slate-600">
 Start small and scale as you grow. No hidden fees, no surprises.
 </p>
 </div>

 <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
 {/* Basic */}
 <div className="pricing-card">
 <h3 className="text-lg font-semibold text-slate-900">Basic</h3>
 <p className="mt-1 text-sm text-slate-500">For solo wholesalers or agents starting out</p>
 <div className="mt-6">
 <span className="text-4xl font-extrabold text-slate-900">$50</span>
 <span className="ml-1 text-sm text-slate-400">/mo</span>
 </div>
 <ul className="mt-6 space-y-3 text-sm">
 {["Single user", "Unlimited auto-dialing", "Limited SMS/email (1K/mo)", "Basic lead scoring", "Email support"].map((item) => (
 <li key={item} className="flex items-center gap-2 text-slate-600">
 <svg className="h-4 w-4 shrink-0 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
 <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
 </svg>
 {item}
 </li>
 ))}
 </ul>
 <a href="#cta" className="btn-ghost mt-8 w-full justify-center">Get Started</a>
 </div>

 {/* Pro — Featured */}
 <div className="pricing-card featured">
 <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-brand-500 px-4 py-1 text-xs font-semibold text-white">Most Popular</div>
 <h3 className="text-lg font-semibold text-slate-900">Pro</h3>
 <p className="mt-1 text-sm text-slate-500">For growing teams scaling their deal flow</p>
 <div className="mt-6">
 <span className="text-4xl font-extrabold text-slate-900">$200</span>
 <span className="ml-1 text-sm text-slate-400">/mo</span>
 </div>
 <ul className="mt-6 space-y-3 text-sm">
 {["Up to 3 team members", "Unlimited blasts & dialing", "Power dialer included", "API integration", "Priority support"].map((item) => (
 <li key={item} className="flex items-center gap-2 text-slate-600">
 <svg className="h-4 w-4 shrink-0 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
 <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
 </svg>
 {item}
 </li>
 ))}
 </ul>
 <a href="#cta" className="btn-primary mt-8 w-full justify-center">Get Started</a>
 </div>

 {/* Combo */}
 <div className="pricing-card">
 <h3 className="text-lg font-semibold text-slate-900">Combo</h3>
 <p className="mt-1 text-sm text-slate-500">Both modes in one powerful account</p>
 <div className="mt-6">
 <span className="text-4xl font-extrabold text-slate-900">$150</span>
 <span className="ml-1 text-sm text-slate-400">/mo</span>
 </div>
 <ul className="mt-6 space-y-3 text-sm">
 {["Single user", "Wholesaler + Agent modes", "Unlimited dialing", "Limited SMS/email (2K/mo)", "Standard support"].map((item) => (
 <li key={item} className="flex items-center gap-2 text-slate-600">
 <svg className="h-4 w-4 shrink-0 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
 <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
 </svg>
 {item}
 </li>
 ))}
 </ul>
 <a href="#cta" className="btn-ghost mt-8 w-full justify-center">Get Started</a>
 </div>
 </div>

 <div className="mt-10 text-center">
 <p className="text-sm text-slate-500">
 Need more? See our{" "}
 <Link to="/pricing" className="font-medium text-brand-500 hover:text-brand-600">
 full pricing page
 </Link>{" "}
 for Combo Pro ($300/mo) and add-ons.
 </p>
 </div>
 </div>
 </section>

 {/* ═══ CTA ═══ */}
 <section id="cta" className="relative overflow-hidden py-20 sm:py-28">
 <div className="absolute inset-0 gradient-bg opacity-5" />
 <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-brand-500/20 blur-3xl" />
 <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-accent-500/20 blur-3xl" />

 <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
 <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
 Ready to Close Deals on Autopilot?
 </h2>
 <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600">
 Join 500+ real estate pros who are closing more deals with less effort. Start your free trial today — no credit card required.
 </p>

 <form
 className="mx-auto mt-10 flex max-w-md flex-col gap-3 sm:flex-row"
 onSubmit={(e) => {
 e.preventDefault();
 window.location.href = "/pricing";
 }}
 >
 <input
 type="email"
 value={email}
 onChange={(e) => setEmail(e.target.value)}
 placeholder="Enter your email"
 required
 className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder-slate-400 shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
 />
 <button type="submit" className="btn-primary shrink-0 justify-center text-sm">
 Start Free Trial
 <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
 <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
 </svg>
 </button>
 </form>

 <p className="mt-4 text-xs text-slate-400">
 Free 14-day trial. No credit card required. Cancel anytime.
 </p>
 </div>
 </section>
 </main>

 {/* ═══ FOOTER ═══ */}
 <footer className="border-t border-slate-200 bg-white py-12">
 <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
 <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
 {/* Brand */}
 <div>
 <div className="flex items-center gap-2.5">
 <Logo />
 <span className="text-lg font-bold tracking-tight text-slate-900">
 Edge<span className="text-brand-500">Pilot</span>
 </span>
 </div>
 <p className="mt-3 text-sm leading-relaxed text-slate-500">
 AI-powered real estate automation. Close more deals with less effort.
 </p>
 </div>

 {/* Product */}
 <div>
 <h4 className="mb-3 text-sm font-semibold text-slate-900">Product</h4>
 <ul className="space-y-2 text-sm text-slate-500">
 <li><Link to="/features" className="hover:text-brand-500 transition-colors">Features</Link></li>
 <li><Link to="/pricing" className="hover:text-brand-500 transition-colors">Pricing</Link></li>
 <li><a href="#" className="hover:text-brand-500 transition-colors">Wholesaler Mode</a></li>
 <li><a href="#" className="hover:text-brand-500 transition-colors">Agent Mode</a></li>
 </ul>
 </div>

 {/* Company */}
 <div>
 <h4 className="mb-3 text-sm font-semibold text-slate-900">Company</h4>
 <ul className="space-y-2 text-sm text-slate-500">
 <li><a href="#" className="hover:text-brand-500 transition-colors">About</a></li>
 <li><a href="#" className="hover:text-brand-500 transition-colors">Blog</a></li>
 <li><a href="#" className="hover:text-brand-500 transition-colors">Careers</a></li>
 <li><a href="#" className="hover:text-brand-500 transition-colors">Contact</a></li>
 </ul>
 </div>

 {/* Legal */}
 <div>
 <h4 className="mb-3 text-sm font-semibold text-slate-900">Legal</h4>
 <ul className="space-y-2 text-sm text-slate-500">
 <li><a href="#" className="hover:text-brand-500 transition-colors">Privacy Policy</a></li>
 <li><a href="#" className="hover:text-brand-500 transition-colors">Terms of Service</a></li>
 <li><a href="#" className="hover:text-brand-500 transition-colors">Cookie Policy</a></li>
 </ul>
 </div>
 </div>

 <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-8 sm:flex-row">
 <p className="text-xs text-slate-400">
 &copy; {new Date().getFullYear()} Edge Pilot. All rights reserved.
 </p>
 <div className="flex items-center gap-4">
 <a href="#" className="text-slate-400 hover:text-slate-600:text-slate-300 transition-colors">
 <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24"><path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"/></svg>
 </a>
 <a href="#" className="text-slate-400 hover:text-slate-600:text-slate-300 transition-colors">
 <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
 </a>
 <a href="#" className="text-slate-400 hover:text-slate-600:text-slate-300 transition-colors">
 <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
 </a>
 </div>
 </div>
 </div>
 </footer>
 </>
 );
}

export default Home;