import { useState, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/features")({
 component: Features,
});

/* ─── Navigation (shared component — inline for simplicity) ─── */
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
 <linearGradient id="logo-grad-f" x1="0" y1="0" x2="32" y2="32">
 <stop offset="0%" stopColor="#2563eb" />
 <stop offset="50%" stopColor="#7c3aed" />
 <stop offset="100%" stopColor="#f59e0b" />
 </linearGradient>
 </defs>
 <path d="M16 2L4 8v7c0 8.5 5.5 16.5 12 19 6.5-2.5 12-10.5 12-19V8L16 2z" fill="url(#logo-grad-f)" fillOpacity="0.12" stroke="url(#logo-grad-f)" strokeWidth="1.5" strokeLinejoin="round" />
 <path d="M10 16l4-5 4 5-2 3h-4l-2-3z" fill="url(#logo-grad-f)" fillOpacity="0.6" />
 <path d="M13 22l3 2 3-2" stroke="url(#logo-grad-f)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
 <circle cx="16" cy="17" r="1.5" fill="url(#logo-grad-f)" />
 </svg>
 <span className="text-lg font-bold tracking-tight text-slate-900">
 Edge<span className="text-brand-500">Pilot</span>
 </span>
 </Link>

 <nav className="hidden items-center gap-1 md:flex">
 <Link to="/" className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100">Home</Link>
 <Link to="/features" className="rounded-lg px-4 py-2 text-sm font-medium text-brand-600 transition-colors hover:bg-brand-50:bg-brand-900/30">Features</Link>
 <Link to="/pricing" className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100">Pricing</Link>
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
 <Link to="/features" className="rounded-lg px-4 py-2 text-sm font-medium text-brand-600 hover:bg-brand-50:bg-brand-900/30" onClick={() => setMobileOpen(false)}>Features</Link>
 <Link to="/pricing" className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100" onClick={() => setMobileOpen(false)}>Pricing</Link>
 <Link to="/#cta" className="btn-primary mt-2 justify-center text-sm" onClick={() => setMobileOpen(false)}>Get Started</Link>
 </nav>
 </div>
 )}
 </header>
 );
}

/* ─── Feature data ─── */
const featureCategories = [
 {
 title: "AI Lead Generation",
 subtitle: "Never run out of motivated leads",
 features: [
 {
 icon: "🎯",
 name: "AI Auto-Dialer",
 description: "Dial through thousands of seller or buyer contacts per day. The AI handles the conversation naturally — qualifying leads, handling objections, and booking appointments without you lifting a finger.",
 details: [
 "Parallel dialing pumps through lists 10x faster than manual calling",
 "AI voice agents use natural language — prospects can't tell it's AI",
 "Auto-detect answering machines, callbacks, and wrong numbers",
 "Works for both seller lists (wholesaler mode) and buyer lists (agent mode)",
 ],
 },
 {
 icon: "🤖",
 name: "Conversational AI",
 description: "Natural-sounding AI that qualifies, overcomes objections, and books appointments. Train it on your pitch and let it run 24/7.",
 details: [
 "Customize the AI script and personality for your market",
 "Handles common objections: 'I'm not interested', 'Call me later', 'What's your offer?'",
 "Real-time sentiment analysis — knows when to push and when to back off",
 "Books qualified appointments directly into your calendar",
 ],
 },
 {
 icon: "📱",
 name: "Multi-Channel Outreach",
 description: "SMS, email, and voice — all automated with AI personalization across every channel. Meet prospects where they are.",
 details: [
 "Automated SMS sequences with personalization tokens",
 "AI-written email campaigns that adapt to recipient behavior",
 "Omnichannel follow-up: call → text → email in one automated flow",
 "Smart frequency capping to avoid burning leads",
 ],
 },
 {
 icon: "📊",
 name: "Smart Lead Scoring",
 description: "Every lead is scored by motivation, timeline, price range, and fit. Hot leads rise to the top automatically.",
 details: [
 "Motivation score based on conversation signals and behavior",
 "Timeline prediction: ready now, 30 days, 90 days, just looking",
 "Price range matching against your deal criteria",
 "Auto-prioritize: top 10% get SMS + call, rest get drip campaigns",
 ],
 },
 ],
 },
 {
 title: "Deal Automation",
 subtitle: "From lead to signed contract — automatically",
 features: [
 {
 icon: "📄",
 name: "Auto Contract Generation",
 description: "Generate assignment and commission contracts instantly from lead conversation data. No templates, no copying and pasting.",
 details: [
 "Assignment contracts (wholesaler) and commission agreements (agent)",
 "Populated automatically from AI conversation data",
 "State-specific compliant templates built in",
 "Send for e-signature with one click",
 ],
 },
 {
 icon: "🤝",
 name: "Investor & Buyer Matching",
 description: "AI matches your deals to the right cash buyers and investors in your network — automatically.",
 details: [
 "Build and maintain an investor/buyer database",
 "AI matchmaking: property details → best-fit buyers",
 "Auto-notify investors when a matching deal comes in",
 "Track investor interest and close rates",
 ],
 },
 {
 icon: "💰",
 name: "Commission Automation",
 description: "Track splits, generate commission agreements, and automate payouts from a single dashboard.",
 details: [
 "Commission split tracking: broker, agent, referral parties",
 "Auto-generate commission agreements with correct splits",
 "Payout tracking and reporting",
 "Integration with major brokerage accounting",
 ],
 },
 {
 icon: "📋",
 name: "List Management",
 description: "Upload, tag, and segment seller/buyer lists. Smart filters find motivated leads fast.",
 details: [
 "Import from CSV, MLS exports, or CRM sync",
 "Tag and segment by property type, location, motivation level",
 "Smart filters: probate, pre-foreclosure, absentee owners, tax delinquent",
 "Auto-enrich with public data (property details, owner info)",
 ],
 },
 ],
 },
 {
 title: "Closing & Operations",
 subtitle: "Close deals faster with a connected team",
 features: [
 {
 icon: "👥",
 name: "Closing Team Management",
 description: "Orchestrate title, escrow, lenders, inspectors — everyone is updated automatically per deal.",
 details: [
 "Add and manage your closing team per deal",
 "Auto-notify team members when a new deal enters their stage",
 "Shared timeline and document repository",
 "Status tracking: what's done, what's pending, who's responsible",
 ],
 },
 {
 icon: "🔔",
 name: "Automated Follow-Ups",
 description: "AI sends personalized follow-ups via SMS and email at the perfect cadence — no manual reminders needed.",
 details: [
 "Intelligent cadence based on lead engagement",
 "Personalized messages using conversation context",
 "A/B test subject lines and message content",
 "Track open rates, reply rates, and conversion",
 ],
 },
 {
 icon: "📈",
 name: "Dashboard Analytics",
 description: "Real-time metrics: calls made, leads qualified, contracts signed, commissions earned. Know your numbers instantly.",
 details: [
 "Live dashboard: calls today, this week, this month",
 "Conversion funnel: calls → qualified → contracts → closed",
 "Revenue tracking: assignment fees, commissions, total pipeline",
 "Export reports for team meetings and broker reviews",
 ],
 },
 {
 icon: "📞",
 name: "Call Recording & Transcription",
 description: "Every call is recorded, transcribed, and analyzed for coaching and compliance.",
 details: [
 "Automatic call recording (compliant with two-party consent laws)",
 "AI transcription with speaker identification",
 "Keyword and objection spotting for coaching",
 "Searchable transcript archive",
 ],
 },
 ],
 },
 {
 title: "Power Tools",
 subtitle: "Advanced capabilities for power users",
 features: [
 {
 icon: "⚡",
 name: "Power Dialer",
 description: "Multi-line simultaneous dialing with intelligent voicemail detection and smart call routing.",
 details: [
 "Dial 3-5 numbers simultaneously — first to pick up gets the call",
 "Voicemail detection: detects answering machines and drops pre-recorded messages",
 "Local presence: calls show a local area code for higher answer rates",
 "Call recording and analytics built in",
 ],
 },
 {
 icon: "🔗",
 name: "API & Integrations",
 description: "Connect your CRM, MLS, or any tool via our REST API. Webhooks push data in real-time.",
 details: [
 "RESTful API with comprehensive documentation",
 "Webhooks for real-time event notifications",
 "Zapier integration for no-code connections",
 "Pre-built integrations with major CRMs and dialers",
 ],
 },
 {
 icon: "📝",
 name: "Digital Signatures",
 description: "Send contracts for e-signature right from the platform. No third-party tools needed.",
 details: [
 "Built-in e-signature — no DocuSign or HelloSign required",
 "Legally binding e-signatures (ESIGN Act compliant)",
 "Track signature status: sent, viewed, signed",
 "Automatic document storage and organization",
 ],
 },
 {
 icon: "🏷️",
 name: "Deal Pipeline",
 description: "Visual kanban board for every deal stage: lead → qualified → contract → closing → done.",
 details: [
 "Drag-and-drop pipeline management",
 "Custom stages to match your workflow",
 "Deal cards show key info: address, price, status, days in stage",
 "Bulk actions: move, tag, assign multiple deals at once",
 ],
 },
 ],
 },
];

/* ─── Features Page ─── */
function Features() {
 const [activeCategory, setActiveCategory] = useState(featureCategories[0].title);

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
 Platform Features
 </span>
 <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
 Everything You Need to{" "}
 <span className="gradient-text">Close More Deals</span>
 </h1>
 <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600">
 16 powerful features designed to automate every step of your real estate workflow — from first dial to signed contract.
 </p>
 </div>
 </section>

 {/* Category Tabs */}
 <div className="sticky top-16 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-xl">
 <div className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-4 py-3 sm:px-6 lg:px-8">
 {featureCategories.map((cat) => (
 <button
 key={cat.title}
 onClick={() => setActiveCategory(cat.title)}
 className={`shrink-0 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
 activeCategory === cat.title
 ? "bg-brand-500 text-white"
 : "text-slate-600 hover:bg-slate-100"
 }`}
 >
 {cat.title}
 </button>
 ))}
 </div>
 </div>

 {/* Feature Details */}
 <section className="py-16 sm:py-20">
 <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
 {featureCategories
 .filter((cat) => cat.title === activeCategory)
 .map((cat) => (
 <div key={cat.title}>
 <div className="mb-8 text-center">
 <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">{cat.title}</h2>
 <p className="mt-2 text-slate-500">{cat.subtitle}</p>
 </div>

 <div className="space-y-12">
 {cat.features.map((feature, i) => (
 <div
 key={feature.name}
 className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"
 >
 <div className="flex items-start gap-4 sm:gap-6">
 <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-2xl">
 {feature.icon}
 </span>
 <div className="min-w-0 flex-1">
 <h3 className="text-xl font-bold text-slate-900">{feature.name}</h3>
 <p className="mt-2 text-base leading-relaxed text-slate-600">
 {feature.description}
 </p>
 <ul className="mt-4 space-y-2">
 {feature.details.map((detail) => (
 <li key={detail} className="flex items-start gap-2 text-sm text-slate-500">
 <svg className="mt-0.5 h-4 w-4 shrink-0 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
 <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
 </svg>
 {detail}
 </li>
 ))}
 </ul>
 </div>
 </div>
 </div>
 ))}
 </div>
 </div>
 ))}
 </div>
 </section>

 {/* CTA */}
 <section className="border-t border-slate-200 bg-slate-50 py-20">
 <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
 <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
 Ready to Try Edge Pilot?
 </h2>
 <p className="mx-auto mt-4 max-w-xl text-lg text-slate-600">
 Start your free 14-day trial. No credit card required. Cancel anytime.
 </p>
 <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
 <Link to="/#cta" className="btn-primary text-base">
 Start Free Trial
 <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
 <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
 </svg>
 </Link>
 <Link to="/pricing" className="btn-ghost text-base">
 View Pricing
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

export default Features;