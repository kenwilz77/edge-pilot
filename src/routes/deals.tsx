import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { DashboardLayout } from "~/components/dashboard-layout";

export const Route = createFileRoute("/deals")({
  component: DealsPage,
});

const stages = ["pending", "matched", "closed"];

const stageLabels: Record<string, string> = {
  pending: "Pending",
  matched: "Matched",
  closed: "Closed",
};

const stageColors: Record<string, string> = {
  pending: "border-l-yellow-500",
  matched: "border-l-blue-500",
  closed: "border-l-green-500",
};

const allDeals = [
  { id: "D-001", address: "123 Oak St, Austin TX", price: "$320,000", fee: "$12,500", stage: "pending", lead: "Maria Garcia", investor: "—", created: "Jul 3" },
  { id: "D-002", address: "456 Pine Ave, Austin TX", price: "$415,000", fee: "$15,000", stage: "pending", lead: "James Wilson", investor: "—", created: "Jul 3" },
  { id: "D-003", address: "789 Maple Dr, Round Rock TX", price: "$280,000", fee: "$10,000", stage: "matched", lead: "Sarah Chen", investor: "Daniel Park", created: "Jul 1" },
  { id: "D-004", address: "147 Birch Rd, Austin TX", price: "$375,000", fee: "$14,000", stage: "matched", lead: "Amanda Torres", investor: "Patricia Lee", created: "Jun 29" },
  { id: "D-005", address: "321 Elm St, Cedar Park TX", price: "$550,000", fee: "$22,000", stage: "closed", lead: "Robert Kim", investor: "Michael Brown", created: "Jun 25" },
  { id: "D-006", address: "258 Spruce Ave, Austin TX", price: "$295,000", fee: "$11,000", stage: "closed", lead: "John Anderson", investor: "Sarah West", created: "Jun 22" },
  { id: "D-007", address: "987 Walnut St, Pflugerville TX", price: "$410,000", fee: "$16,500", stage: "pending", lead: "Michael Davis", investor: "—", created: "Jul 2" },
];

function StageCard({ stage, deals }: { stage: string; deals: typeof allDeals }) {
  const filtered = deals.filter((d) => d.stage === stage);
  return (
    <div className="flex flex-col rounded-2xl border border-slate-200 bg-slate-50/50">
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
        <h3 className="text-sm font-semibold text-slate-700">{stageLabels[stage]}</h3>
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 text-xs font-medium text-slate-500">
          {filtered.length}
        </span>
      </div>
      <div className="flex-1 space-y-3 p-3">
        {filtered.length === 0 && (
          <div className="py-8 text-center text-xs text-slate-400">No deals</div>
        )}
        {filtered.map((deal) => (
          <div key={deal.id} className={`rounded-xl border border-slate-200 bg-white p-4 border-l-4 ${stageColors[stage]} transition-all hover:shadow-md`}>
            <div className="flex items-start justify-between">
              <span className="text-xs font-medium text-slate-400">{deal.id}</span>
            </div>
            <p className="mt-1 text-sm font-semibold text-slate-900">{deal.address}</p>
            <div className="mt-2 space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Price</span>
                <span className="font-medium text-slate-700">{deal.price}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Fee</span>
                <span className="font-medium text-green-600">{deal.fee}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Lead</span>
                <span className="text-slate-600">{deal.lead}</span>
              </div>
              {deal.investor !== "—" && (
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Investor</span>
                  <span className="text-slate-600">{deal.investor}</span>
                </div>
              )}
            </div>
            <p className="mt-2 text-xs text-slate-400">Created {deal.created}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function DealsPage() {
  const [view, setView] = useState<"pipeline" | "list">("pipeline");

  return (
    <DashboardLayout title="Deals" subtitle="Track your deal pipeline from pending to closed">
      {/* View toggle */}
      <div className="flex items-center justify-between">
        <div className="flex gap-1 rounded-xl border border-slate-200 p-1">
          <button
            onClick={() => setView("pipeline")}
            className={`rounded-lg px-4 py-1.5 text-xs font-medium transition-colors ${
              view === "pipeline" ? "bg-brand-500 text-white" : "text-slate-500 hover:text-slate-700"
            }`}
          >
            Pipeline
          </button>
          <button
            onClick={() => setView("list")}
            className={`rounded-lg px-4 py-1.5 text-xs font-medium transition-colors ${
              view === "list" ? "bg-brand-500 text-white" : "text-slate-500 hover:text-slate-700"
            }`}
          >
            List
          </button>
        </div>
        <button className="btn-primary text-xs px-4 py-2">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          New Deal
        </button>
      </div>

      {/* Pipeline View */}
      {view === "pipeline" && (
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {stages.map((stage) => (
            <StageCard key={stage} stage={stage} deals={allDeals} />
          ))}
        </div>
      )}

      {/* List View */}
      {view === "list" && (
        <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50">
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-400">ID</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-400">Address</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-400">Lead</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-400">Price</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-400">Fee</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-400">Stage</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-400">Investor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {allDeals.map((deal) => (
                  <tr key={deal.id} className="transition-colors hover:bg-slate-50">
                    <td className="px-4 py-3 text-xs font-medium text-slate-400">{deal.id}</td>
                    <td className="px-4 py-3 font-medium text-slate-900">{deal.address}</td>
                    <td className="px-4 py-3 text-slate-600">{deal.lead}</td>
                    <td className="px-4 py-3 text-slate-700">{deal.price}</td>
                    <td className="px-4 py-3 text-green-600 font-medium">{deal.fee}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        deal.stage === "pending" ? "bg-yellow-100 text-yellow-700" :
                        deal.stage === "matched" ? "bg-blue-100 text-blue-700" :
                        "bg-green-100 text-green-700"
                      }`}>
                        {deal.stage}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-500 text-xs">{deal.investor}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}