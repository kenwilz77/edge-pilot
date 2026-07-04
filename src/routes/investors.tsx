import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { DashboardLayout } from "~/components/dashboard-layout";

export const Route = createFileRoute("/investors")({
  component: InvestorsPage,
});

const mockInvestors = [
  { id: "1", name: "Daniel Park", email: "daniel@parkinvestments.com", phone: "(555) 111-2222", deals: 5, total: "$1.2M", criteria: "Single family, <$400K" },
  { id: "2", name: "Patricia Lee", email: "patricia@lee-group.com", phone: "(555) 333-4444", deals: 3, total: "$890K", criteria: "Multi-family, <$600K" },
  { id: "3", name: "Michael Brown", email: "michael@browncapital.com", phone: "(555) 555-6666", deals: 7, total: "$2.1M", criteria: "Fix & flip, <$350K" },
  { id: "4", name: "Sarah West", email: "sarah@westproperties.com", phone: "(555) 777-8888", deals: 2, total: "$550K", criteria: "Buy & hold, <$300K" },
  { id: "5", name: "James Taylor", email: "james@taylorinvest.com", phone: "(555) 999-0000", deals: 4, total: "$980K", criteria: "Single family, <$450K" },
];

function InvestorsPage() {
  const [search, setSearch] = useState("");

  const filtered = mockInvestors.filter((inv) =>
    !search || inv.name.toLowerCase().includes(search.toLowerCase()) || inv.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout title="Investors" subtitle="Manage your cash buyers and investment partners">
      <div className="flex items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <svg className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search investors..."
            className="block w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 transition-colors"
          />
        </div>
        <button className="btn-primary text-xs px-4 py-2 ml-3">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Add Investor
        </button>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((inv) => (
          <div key={inv.id} className="rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:shadow-md">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-600">
                {inv.name.split(" ").map((n) => n[0]).join("")}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900">{inv.name}</p>
                <p className="text-xs text-slate-400 truncate">{inv.email}</p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3">
              <div>
                <p className="text-xs text-slate-400">Deals</p>
                <p className="text-sm font-bold text-slate-900">{inv.deals}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Total Invested</p>
                <p className="text-sm font-bold text-green-600">{inv.total}</p>
              </div>
            </div>
            <div className="mt-3">
              <p className="text-xs text-slate-400">Criteria</p>
              <p className="text-sm text-slate-600">{inv.criteria}</p>
            </div>
            <div className="mt-3">
              <p className="text-xs text-slate-400">Phone</p>
              <p className="text-sm text-slate-600">{inv.phone}</p>
            </div>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}