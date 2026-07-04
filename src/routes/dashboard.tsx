import { createFileRoute } from "@tanstack/react-router";
import { DashboardLayout } from "~/components/dashboard-layout";

export const Route = createFileRoute("/dashboard")({
  component: DashboardPage,
});

/* ─── Mock data ─── */
const stats = [
  { label: "Deals Closed", value: "12", change: "+3 this month", trend: "up" },
  { label: "Assignment Fees", value: "$87,500", change: "+$24K this month", trend: "up" },
  { label: "Active Leads", value: "48", change: "12 new this week", trend: "up" },
  { label: "Conversations Today", value: "37", change: "42 yesterday", trend: "down" },
];

const recentLeads = [
  { name: "Maria Garcia", phone: "(555) 123-4567", address: "123 Oak St, Austin TX", status: "Interested", score: 92, time: "2m ago" },
  { name: "James Wilson", phone: "(555) 987-6543", address: "456 Pine Ave, Austin TX", status: "Calling...", score: 78, time: "5m ago" },
  { name: "Sarah Chen", phone: "(555) 456-7890", address: "789 Maple Dr, Round Rock TX", status: "Qualified", score: 95, time: "12m ago" },
  { name: "Robert Kim", phone: "(555) 234-5678", address: "321 Elm St, Cedar Park TX", status: "Contract", score: 88, time: "25m ago" },
  { name: "Lisa Brown", phone: "(555) 876-5432", address: "654 Cedar Ln, Austin TX", status: "New", score: 45, time: "1h ago" },
];

const pipeLineDeals = [
  { address: "123 Oak St", stage: "pending", price: "$320,000", fee: "$12,500", daysInStage: 3 },
  { address: "456 Pine Ave", stage: "pending", price: "$415,000", fee: "$15,000", daysInStage: 1 },
  { address: "789 Maple Dr", stage: "matched", price: "$280,000", fee: "$10,000", daysInStage: 5 },
  { address: "321 Elm St", stage: "closed", price: "$550,000", fee: "$22,000", daysInStage: 0 },
];

/* ─── Status Badge ─── */
function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    "New": "bg-slate-100 text-slate-600",
    "Calling...": "bg-yellow-100 text-yellow-700",
    "Interested": "bg-green-100 text-green-700",
    "Qualified": "bg-blue-100 text-blue-700",
    "Contract": "bg-purple-100 text-purple-700",
    "pending": "bg-yellow-100 text-yellow-700",
    "matched": "bg-blue-100 text-blue-700",
    "closed": "bg-green-100 text-green-700",
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${colors[status] || "bg-slate-100 text-slate-600"}`}>
      {status}
    </span>
  );
}

/* ─── Dashboard Page ─── */
function DashboardPage() {
  return (
    <DashboardLayout title="Dashboard" subtitle="Your real estate automation overview">
      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:shadow-md">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">{stat.label}</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">{stat.value}</p>
            <p className={`mt-0.5 text-xs ${stat.trend === "up" ? "text-green-600" : "text-red-500"}`}>
              {stat.change}
            </p>
          </div>
        ))}
      </div>

      {/* Two-column layout */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* Pipeline Summary */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-base font-semibold text-slate-900">Deal Pipeline</h2>
          <div className="mt-4 space-y-3">
            {pipeLineDeals.map((deal) => (
              <div key={deal.address} className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-900 truncate">{deal.address}</p>
                  <p className="text-xs text-slate-400">{deal.price} · Fee: {deal.fee}</p>
                </div>
                <div className="flex items-center gap-2 ml-3">
                  <StatusBadge status={deal.stage} />
                  {deal.daysInStage > 0 && (
                    <span className="text-xs text-slate-400">{deal.daysInStage}d</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Leads */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Recent Leads</h2>
            <span className="text-xs text-slate-400">Score</span>
          </div>
          <div className="mt-4 space-y-2">
            {recentLeads.map((lead) => (
              <div key={lead.name} className="flex items-center justify-between rounded-xl bg-slate-50 p-3 transition-all hover:bg-slate-100">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-slate-900">{lead.name}</p>
                    <StatusBadge status={lead.status} />
                  </div>
                  <p className="text-xs text-slate-400 truncate">{lead.address}</p>
                  <p className="text-xs text-slate-400">{lead.phone} · {lead.time}</p>
                </div>
                <div className="flex items-center gap-2 ml-3">
                  <div className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                    lead.score >= 90 ? "bg-green-100 text-green-700" :
                    lead.score >= 70 ? "bg-blue-100 text-blue-700" :
                    lead.score >= 50 ? "bg-yellow-100 text-yellow-700" :
                    "bg-slate-100 text-slate-500"
                  }`}>
                    {lead.score}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Activity Section */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-base font-semibold text-slate-900">AI Activity Feed</h2>
        <div className="mt-4 space-y-3">
          {[
            { action: "AI called Maria Garcia — lead interested, asking $320K", time: "2 min ago", type: "call" },
            { action: "Contract generated for 123 Oak St — sent for signature", time: "10 min ago", type: "contract" },
            { action: "New match: 789 Maple Dr → Investor Daniel Park", time: "25 min ago", type: "match" },
            { action: "James Wilson voicemail dropped — follow-up scheduled", time: "1 hour ago", type: "voicemail" },
            { action: "Deal closed: 321 Elm St — $22K assignment fee", time: "3 hours ago", type: "closed" },
          ].map((item, i) => (
            <div key={i} className="flex items-start gap-3 rounded-xl bg-slate-50 p-3">
              <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs ${
                item.type === "call" ? "bg-blue-100 text-blue-600" :
                item.type === "contract" ? "bg-purple-100 text-purple-600" :
                item.type === "match" ? "bg-green-100 text-green-600" :
                item.type === "closed" ? "bg-amber-100 text-amber-600" :
                "bg-slate-100 text-slate-500"
              }`}>
                {item.type === "call" ? "📞" : item.type === "contract" ? "📄" : item.type === "match" ? "🤝" : item.type === "closed" ? "💰" : "📨"}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-slate-700">{item.action}</p>
                <p className="text-xs text-slate-400 mt-0.5">{item.time}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}