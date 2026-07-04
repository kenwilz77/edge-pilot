import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { DashboardLayout } from "~/components/dashboard-layout";

export const Route = createFileRoute("/leads")({
  component: LeadsPage,
});

const mockLeads = [
  { id: "1", name: "Maria Garcia", phone: "(555) 123-4567", email: "maria@email.com", address: "123 Oak St, Austin TX", source: "Auto-Dialer", status: "Interested", score: 92, created: "2026-07-03" },
  { id: "2", name: "James Wilson", phone: "(555) 987-6543", email: "james@email.com", address: "456 Pine Ave, Austin TX", source: "List Import", status: "Calling...", score: 78, created: "2026-07-03" },
  { id: "3", name: "Sarah Chen", phone: "(555) 456-7890", email: "sarah@email.com", address: "789 Maple Dr, Round Rock TX", source: "Auto-Dialer", status: "Qualified", score: 95, created: "2026-07-02" },
  { id: "4", name: "Robert Kim", phone: "(555) 234-5678", email: "robert@email.com", address: "321 Elm St, Cedar Park TX", source: "Manual", status: "Contract", score: 88, created: "2026-07-02" },
  { id: "5", name: "Lisa Brown", phone: "(555) 876-5432", email: "lisa@email.com", address: "654 Cedar Ln, Austin TX", source: "Auto-Dialer", status: "New", score: 45, created: "2026-07-01" },
  { id: "6", name: "Michael Davis", phone: "(555) 345-6789", email: "michael@email.com", address: "987 Walnut St, Pflugerville TX", source: "List Import", status: "New", score: 34, created: "2026-06-30" },
  { id: "7", name: "Amanda Torres", phone: "(555) 567-8901", email: "amanda@email.com", address: "147 Birch Rd, Austin TX", source: "Auto-Dialer", status: "Qualified", score: 82, created: "2026-06-30" },
  { id: "8", name: "John Anderson", phone: "(555) 678-9012", email: "john@email.com", address: "258 Spruce Ave, Austin TX", source: "Manual", status: "Interested", score: 71, created: "2026-06-29" },
];

const statusColors: Record<string, string> = {
  "New": "bg-slate-100 text-slate-600",
  "Calling...": "bg-yellow-100 text-yellow-700",
  "Interested": "bg-green-100 text-green-700",
  "Qualified": "bg-blue-100 text-blue-700",
  "Contract": "bg-purple-100 text-purple-700",
  "Closed": "bg-amber-100 text-amber-700",
};

function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${statusColors[status] || "bg-slate-100 text-slate-600"}`}>
      {status}
    </span>
  );
}

function LeadsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filtered = mockLeads.filter((l) => {
    if (statusFilter !== "all" && l.status !== statusFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return l.name.toLowerCase().includes(q) || l.address.toLowerCase().includes(q) || l.phone.includes(q);
    }
    return true;
  });

  const statuses = ["all", ...new Set(mockLeads.map((l) => l.status))];

  return (
    <DashboardLayout title="Leads" subtitle="Manage your seller and buyer leads">
      {/* Actions bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <svg className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search leads..."
            className="block w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 transition-colors"
          />
        </div>
        <div className="flex items-center gap-3">
          <div className="flex gap-1 rounded-xl border border-slate-200 p-1">
            {statuses.map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  statusFilter === s
                    ? "bg-brand-500 text-white"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                {s === "all" ? "All" : s}
              </button>
            ))}
          </div>
          <button className="btn-primary text-xs px-4 py-2">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Add Lead
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50">
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-400">Name</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-400">Contact</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-400">Address</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-400">Source</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-400">Status</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-400">Score</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-400">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((lead) => (
                <tr key={lead.id} className="transition-colors hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">{lead.name}</td>
                  <td className="px-4 py-3">
                    <div className="text-slate-600">{lead.phone}</div>
                    <div className="text-xs text-slate-400">{lead.email}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-600 max-w-[200px] truncate">{lead.address}</td>
                  <td className="px-4 py-3 text-slate-500 text-xs">{lead.source}</td>
                  <td className="px-4 py-3"><StatusBadge status={lead.status} /></td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-bold ${
                      lead.score >= 90 ? "bg-green-100 text-green-700" :
                      lead.score >= 70 ? "bg-blue-100 text-blue-700" :
                      lead.score >= 50 ? "bg-yellow-100 text-yellow-700" :
                      "bg-slate-100 text-slate-500"
                    }`}>
                      {lead.score}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-400 text-xs">{lead.created}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="py-12 text-center text-sm text-slate-400">No leads found</div>
        )}
      </div>
    </DashboardLayout>
  );
}