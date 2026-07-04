// Edge Pilot — Lead Upload (CSV Import) Page
import { useState, useRef } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/leads/upload")({ component: UploadPage });

const API_BASE = "";

function UploadPage() {
  const fileInput = useRef<HTMLInputElement>(null);
  const [token] = useState(localStorage.getItem("ep-token") || "");
  const [leads, setLeads] = useState<any[]>([]);
  const [columns, setColumns] = useState<string[]>([]);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<{ imported: number; errors: string[]; total: number } | null>(null);
  const [error, setError] = useState("");

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setResult(null);

    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      const lines = text.split("\n").filter(l => l.trim());
      if (lines.length < 2) { setError("CSV must have a header row and at least one data row"); return; }

      const headers = lines[0].split(",").map(h => h.trim().replace(/^["']|["']$/g, ""));
      setColumns(headers);

      // Auto-map columns
      const autoMap: Record<string, string> = {};
      for (const h of headers) {
        const lower = h.toLowerCase();
        if (lower.includes("name") || lower.includes("full")) autoMap[h] = "name";
        else if (lower.includes("phone") || lower.includes("cell") || lower.includes("mobile")) autoMap[h] = "phone";
        else if (lower.includes("email")) autoMap[h] = "email";
        else if (lower.includes("address") || lower.includes("property") || lower.includes("street")) autoMap[h] = "address";
        else autoMap[h] = "ignore";
      }
      setMapping(autoMap);

      // Parse data rows
      const parsed = lines.slice(1).map(line => {
        const vals = line.split(",").map(v => v.trim().replace(/^["']|["']$/g, ""));
        const row: Record<string, string> = {};
        headers.forEach((h, i) => { row[h] = vals[i] || ""; });
        return row;
      }).filter(r => r[headers[0]] || r[headers[1]]); // at least first two cols
      setLeads(parsed);
    };
    reader.readAsText(file);
  };

  const handleImport = async () => {
    setImporting(true);
    setError("");
    try {
      const mappedLeads = leads.map(row => {
        const lead: Record<string, string> = {};
        for (const [col, field] of Object.entries(mapping)) {
          if (field !== "ignore") lead[field] = row[col] || "";
        }
        return lead;
      });

      const res = await fetch(`${API_BASE}/api/leads/batch`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, leads: mappedLeads }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); setImporting(false); return; }
      setResult(data);
      setImporting(false);
    } catch (e: any) {
      setError(e.message || "Import failed");
      setImporting(false);
    }
  };

  if (!token) {
    return <div className="min-h-screen flex items-center justify-center"><div className="text-center"><p className="mb-4">Please login first</p><Link to="/login" className="btn-primary">Login</Link></div></div>;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b bg-white px-6 py-4">
        <div className="mx-auto max-w-6xl flex items-center justify-between">
          <Link to="/" className="text-lg font-bold text-brand-600">EdgePilot</Link>
          <nav className="flex items-center gap-4 text-sm">
            <Link to="/leads/upload" className="font-medium text-brand-600">Upload</Link>
            <Link to="/dialer" className="text-slate-600 hover:text-brand-600">Dialer</Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-8">
        <h1 className="text-2xl font-bold mb-2">Import Leads</h1>
        <p className="text-slate-500 mb-6">Upload a CSV file of sellers or buyers to start dialing.</p>

        {/* Upload */}
        <div className="bg-white rounded-2xl border p-6 mb-6">
          <label className="block mb-4">
            <div className="border-2 border-dashed rounded-xl p-8 text-center cursor-pointer hover:border-brand-400 transition-colors">
              <input ref={fileInput} type="file" accept=".csv" onChange={handleFile} className="hidden" />
              <div className="text-4xl mb-2">📁</div>
              <p className="text-sm text-slate-500">Click to select a CSV file</p>
              <p className="text-xs text-slate-400 mt-1">Columns: name, phone, email, address</p>
            </div>
          </label>
        </div>

        {/* Column Mapping */}
        {columns.length > 0 && (
          <div className="bg-white rounded-2xl border p-6 mb-6">
            <h2 className="text-lg font-semibold mb-4">Column Mapping</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {columns.map(col => (
                <div key={col} className="flex items-center gap-2">
                  <span className="text-sm font-medium w-32 truncate">{col}</span>
                  <select value={mapping[col] || "ignore"} onChange={e => setMapping({...mapping, [col]: e.target.value})} className="flex-1 rounded-lg border px-3 py-1.5 text-sm">
                    <option value="ignore">— Ignore —</option>
                    <option value="name">Name</option>
                    <option value="phone">Phone</option>
                    <option value="email">Email</option>
                    <option value="address">Address</option>
                  </select>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Preview */}
        {leads.length > 0 && (
          <div className="bg-white rounded-2xl border p-6 mb-6">
            <h2 className="text-lg font-semibold mb-2">Preview ({leads.length} leads)</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-slate-500">
                    {columns.filter(c => mapping[c] !== "ignore").map(c => (
                      <th key={c} className="py-2 pr-4 font-medium">{c} <span className="text-xs text-brand-500">→ {mapping[c]}</span></th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {leads.slice(0, 10).map((lead, i) => (
                    <tr key={i} className="border-b last:border-0">
                      {columns.filter(c => mapping[c] !== "ignore").map(c => (
                        <td key={c} className="py-2 pr-4 text-slate-700">{lead[c]}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              {leads.length > 10 && <p className="text-xs text-slate-400 mt-2">... and {leads.length - 10} more</p>}
            </div>
          </div>
        )}

        {error && <div className="bg-red-50 text-red-600 text-sm rounded-xl px-4 py-2 mb-4">{error}</div>}

        {/* Import Button */}
        {leads.length > 0 && !result && (
          <button onClick={handleImport} disabled={importing} className="btn-primary">
            {importing ? "Importing..." : `Import ${leads.length} Leads`}
          </button>
        )}

        {/* Results */}
        {result && (
          <div className="bg-green-50 rounded-2xl border border-green-200 p-6 text-center">
            <div className="text-4xl mb-2">🎉</div>
            <h2 className="text-xl font-bold text-green-700">Import Complete!</h2>
            <p className="text-green-600 mt-1">{result.imported} of {result.total} leads imported</p>
            {result.errors.length > 0 && (
              <div className="mt-3 text-left">
                <p className="text-sm font-medium text-amber-600">Warnings:</p>
                {result.errors.slice(0, 5).map((e, i) => <p key={i} className="text-xs text-amber-500">{e}</p>)}
              </div>
            )}
            <div className="flex gap-3 justify-center mt-6">
              <Link to="/dialer" className="btn-primary">Start Dialing</Link>
              <button onClick={() => { setLeads([]); setColumns([]); setResult(null); }} className="btn-ghost">Upload Another</button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}