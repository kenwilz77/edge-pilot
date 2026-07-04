// Edge Pilot — Auto-Dialer Workflow Page
import { useState, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/dialer")({ component: DialerPage });

const API_BASE = "";

const OFFER_GUIDE: Record<string, { min: number; max: number; label: string }> = {
  probate: { min: 50, max: 60, label: "Probate" },
  fsbo: { min: 70, max: 70, label: "FSBO / For Sale By Owner" },
  pre_foreclosure: { min: 60, max: 65, label: "Pre-Foreclosure" },
  vacant: { min: 40, max: 50, label: "Vacant / Abandoned" },
  divorce: { min: 55, max: 65, label: "Divorce / Separation" },
  inheritance: { min: 50, max: 60, label: "Inherited Property" },
  landlord: { min: 65, max: 75, label: "Landlord / Tenant Issue" },
  standard: { min: 70, max: 80, label: "Standard Motivated" },
};

const QUALIFICATION_QUESTIONS = [
  { id: "situation", question: "What's your situation with the property?", options: ["Probate", "Relocating", "Divorce", "Financial hardship", "Retiring", "Inheritance", "Just want to sell", "Landlord"] },
  { id: "timeline", question: "When would you want to move forward?", options: ["ASAP — within 30 days", "1-3 months", "3-6 months", "Not sure / just exploring"] },
  { id: "challenges", question: "Any challenges with the property?", options: ["Needs repairs", "Tenant occupied", "Title issues", "Code violations", "None that I know of", "Tax liens", "Other"] },
  { id: "priority", question: "What's most important — speed, certainty, or price?", options: ["Speed — need to sell fast", "Certainty — guaranteed close", "Price — highest offer", "Combination"] },
  { id: "asking", question: "What are you hoping to get for the property?", options: ["Below market", "At market value", "Above market", "Not sure / open to offers"] },
  { id: "condition", question: "How would you describe the property condition?", options: ["Excellent — move-in ready", "Good — minor repairs needed", "Fair — needs significant work", "Poor — major renovation needed", "Don't know / haven't seen it"] },
];

function DialerPage() {
  const [token] = useState(localStorage.getItem("ep-token") || "");
  const [leads, setLeads] = useState<any[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [calling, setCalling] = useState(false);
  const [step, setStep] = useState<"ready" | "qualifying" | "disposition" | "done">("ready");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [motivation, setMotivation] = useState(3);
  const [propertyCondition, setPropertyCondition] = useState("");
  const [notes, setNotes] = useState("");
  const [dealType, setDealType] = useState("standard");
  const [askingPrice, setAskingPrice] = useState(0);
  const [dealTypeLabel, setDealTypeLabel] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) { setLoading(false); return; }
    fetch(`${API_BASE}/api/leads?token=${token}&limit=100`)
      .then(r => r.json())
      .then(d => { setLeads(d.leads || []); setLoading(false); })
      .catch(() => { setLoading(false); });
  }, [token]);

  const currentLead = leads[currentIdx];

  const handleStartCall = () => {
    setCalling(true);
    setStep("qualifying");
    setAnswers({});
    setMotivation(3);
    setPropertyCondition("");
    setNotes("");
    // Simulate a brief connection delay
    setTimeout(() => setCalling(false), 1500);
  };

  const answerQuestion = (qId: string, answer: string) => {
    setAnswers(prev => ({ ...prev, [qId]: answer }));

    // Auto-set deal type based on situation
    if (qId === "situation") {
      const situationMap: Record<string, string> = {
        "Probate": "probate", "Relocating": "standard", "Divorce": "divorce",
        "Financial hardship": "pre_foreclosure", "Retiring": "standard",
        "Inheritance": "inheritance", "Just want to sell": "fsbo", "Landlord": "landlord"
      };
      const dt = situationMap[answer] || "standard";
      setDealType(dt);
      setDealTypeLabel(answer);
    }
  };

  const handleSaveDisposition = async () => {
    if (!currentLead) return;
    try {
      await fetch(`${API_BASE}/api/conversations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          lead_id: currentLead.id,
          questions_answers: answers,
          motivation_level: motivation,
          timeline: answers.timeline || "",
          property_condition: propertyCondition,
          transcript: `Qualification call completed. Motivation: ${motivation}/5. Condition: ${propertyCondition}`,
        }),
      });
      setStep("done");
    } catch (e: any) {
      setError(e.message);
    }
  };

  const nextLead = () => {
    if (currentIdx < leads.length - 1) {
      setCurrentIdx(currentIdx + 1);
      setStep("ready");
    } else {
      setStep("done");
    }
  };

  // Offer calculation
  const guide = OFFER_GUIDE[dealType] || OFFER_GUIDE.standard;
  const minOfferPct = guide.min;
  const maxOfferPct = guide.max;
  const minOffer = askingPrice > 0 ? Math.round(askingPrice * minOfferPct / 100) : 0;
  const maxOffer = askingPrice > 0 ? Math.round(askingPrice * maxOfferPct / 100) : 0;
  const potentialFee = maxOffer > 0 ? Math.round(maxOffer * 0.1) : 0;

  if (!token) {
    return <div className="min-h-screen flex items-center justify-center"><div className="text-center"><p className="mb-4">Please login first</p><Link to="/login" className="btn-primary">Login</Link></div></div>;
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><div className="text-slate-400">Loading leads...</div></div>;
  }

  if (leads.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50">
        <header className="border-b bg-white px-6 py-4">
          <div className="mx-auto max-w-6xl flex items-center justify-between">
            <Link to="/" className="text-lg font-bold text-brand-600">EdgePilot</Link>
            <nav className="flex items-center gap-4 text-sm">
              <Link to="/leads/upload" className="text-slate-600 hover:text-brand-600">Upload</Link>
              <Link to="/dialer" className="font-medium text-brand-600">Dialer</Link>
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-2xl px-6 py-16 text-center">
          <div className="text-6xl mb-4">📞</div>
          <h1 className="text-2xl font-bold mb-2">No leads yet</h1>
          <p className="text-slate-500 mb-6">Upload a CSV of sellers or buyers to start dialing.</p>
          <Link to="/leads/upload" className="btn-primary">Upload Leads</Link>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b bg-white px-6 py-4">
        <div className="mx-auto max-w-6xl flex items-center justify-between">
          <Link to="/" className="text-lg font-bold text-brand-600">EdgePilot</Link>
          <nav className="flex items-center gap-4 text-sm">
            <Link to="/leads/upload" className="text-slate-600 hover:text-brand-600">Upload</Link>
            <Link to="/dialer" className="font-medium text-brand-600">Dialer</Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-8">
        {error && <div className="bg-red-50 text-red-600 text-sm rounded-xl px-4 py-2 mb-4">{error}</div>}

        {/* Progress */}
        <div className="mb-6 flex items-center gap-2 text-sm text-slate-400">
          <span className="font-medium text-slate-700">Lead {currentIdx + 1} of {leads.length}</span>
          <div className="flex-1 h-1.5 bg-slate-200 rounded-full overflow-hidden">
            <div className="h-full bg-brand-500 rounded-full transition-all" style={{ width: `${((currentIdx + 1) / leads.length) * 100}%` }} />
          </div>
        </div>

        {step === "ready" && (
          <div className="bg-white rounded-2xl border p-8 text-center">
            <div className="text-5xl mb-4">👤</div>
            <h2 className="text-2xl font-bold mb-1">{currentLead.name || "Unknown"}</h2>
            <p className="text-lg text-slate-500 mb-2">{currentLead.phone}</p>
            {currentLead.address && <p className="text-sm text-slate-400 mb-6">{currentLead.address}</p>}
            {!currentLead.address && <p className="text-sm text-slate-400 mb-6">No address on file</p>}

            {/* Asking price input for offer calc */}
            <div className="max-w-xs mx-auto mb-6">
              <label className="block text-sm font-medium text-slate-600 mb-1">Asking price (estimate)</label>
              <input type="number" value={askingPrice || ""} onChange={e => setAskingPrice(Number(e.target.value))} placeholder="$0" className="w-full rounded-xl border px-4 py-2 text-center text-lg font-semibold" />
            </div>

            {/* Offer calculator preview */}
            {askingPrice > 0 && (
              <div className="bg-brand-50 rounded-xl p-4 mb-6 text-sm">
                <p className="font-semibold text-brand-700 mb-2">📊 Offer Range (Standard)</p>
                <p className="text-brand-600">Min offer: <strong>${minOffer.toLocaleString()}</strong> ({minOfferPct}%)</p>
                <p className="text-brand-600">Max offer: <strong>${maxOffer.toLocaleString()}</strong> ({maxOfferPct}%)</p>
                <p className="text-brand-600">Est. assignment fee: <strong>${potentialFee.toLocaleString()}</strong></p>
              </div>
            )}

            <button onClick={handleStartCall} disabled={calling} className="btn-primary text-lg px-8 py-3">
              {calling ? "Connecting..." : "📞 Start Call"}
            </button>
          </div>
        )}

        {step === "qualifying" && (
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Questions */}
            <div className="lg:col-span-2 space-y-4">
              {QUALIFICATION_QUESTIONS.map((q) => {
                const answered = answers[q.id];
                return (
                  <div key={q.id} className={`bg-white rounded-2xl border p-5 transition-all ${answered ? "border-brand-200 bg-brand-50/30" : ""}`}>
                    <p className="font-medium mb-3">{q.question}</p>
                    <div className="flex flex-wrap gap-2">
                      {q.options.map(opt => (
                        <button key={opt} onClick={() => answerQuestion(q.id, opt)}
                          className={`px-3 py-1.5 rounded-lg text-sm transition-all ${answered === opt ? "bg-brand-500 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
                        >{opt}</button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Offer Calculator Sidebar */}
            <div className="space-y-4">
              <div className="bg-white rounded-2xl border p-5">
                <h3 className="font-semibold mb-3">📊 Offer Calculator</h3>
                {dealTypeLabel && <p className="text-xs text-brand-600 mb-2">Type: {dealTypeLabel}</p>}
                <div className="mb-3">
                  <label className="text-xs font-medium text-slate-500">Deal Type</label>
                  <select value={dealType} onChange={e => setDealType(e.target.value)} className="w-full rounded-lg border px-3 py-1.5 text-sm mt-1">
                    {Object.entries(OFFER_GUIDE).map(([key, val]) => (
                      <option key={key} value={key}>{val.label} ({val.min}-{val.max}%)</option>
                    ))}
                  </select>
                </div>
                <div className="mb-3">
                  <label className="text-xs font-medium text-slate-500">Asking / ARV</label>
                  <input type="number" value={askingPrice || ""} onChange={e => setAskingPrice(Number(e.target.value))} className="w-full rounded-lg border px-3 py-1.5 text-sm mt-1" placeholder="$250,000" />
                </div>
                {askingPrice > 0 && (
                  <div className="bg-brand-50 rounded-xl p-3 text-sm space-y-1">
                    <p className="font-medium text-brand-700">Offer Range</p>
                    <p>Min: <strong>${minOffer.toLocaleString()}</strong></p>
                    <p>Max: <strong>${maxOffer.toLocaleString()}</strong></p>
                    <p className="text-green-600 font-medium">Fee: ${potentialFee.toLocaleString()}</p>
                  </div>
                )}
              </div>

              <button onClick={() => setStep("disposition")} disabled={Object.keys(answers).length < 3}
                className="btn-primary w-full justify-center">
                Complete Call →
              </button>
            </div>
          </div>
        )}

        {step === "disposition" && (
          <div className="max-w-2xl mx-auto bg-white rounded-2xl border p-8">
            <h2 className="text-xl font-bold mb-6">Call Disposition</h2>

            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium mb-2">Motivation Level</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map(n => (
                    <button key={n} onClick={() => setMotivation(n)}
                      className={`w-12 h-12 rounded-xl text-lg font-bold transition-all ${motivation >= n ? "bg-brand-500 text-white" : "bg-slate-100 text-slate-400"}`}
                    >{n}</button>
                  ))}
                </div>
                <p className="text-xs text-slate-400 mt-1">{motivation >= 4 ? "🔥 Hot lead" : motivation >= 3 ? "👍 Warm" : "👎 Cold"}</p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Property Condition</label>
                <select value={propertyCondition} onChange={e => setPropertyCondition(e.target.value)} className="w-full rounded-xl border px-4 py-2.5 text-sm">
                  <option value="">Select condition...</option>
                  <option value="excellent">Excellent — move-in ready</option>
                  <option value="good">Good — minor repairs</option>
                  <option value="fair">Fair — needs work</option>
                  <option value="poor">Poor — major renovation needed</option>
                  <option value="unknown">Unknown / Haven't seen</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Notes</label>
                <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3} className="w-full rounded-xl border px-4 py-2.5 text-sm" placeholder="Any additional notes..." />
              </div>

              {/* Summary */}
              <div className="bg-slate-50 rounded-xl p-4 text-sm">
                <h3 className="font-semibold mb-2">Call Summary</h3>
                {Object.entries(answers).map(([q, a]) => (
                  <p key={q} className="text-slate-600"><span className="font-medium capitalize">{q}:</span> {a}</p>
                ))}
              </div>

              <button onClick={handleSaveDisposition} className="btn-primary w-full justify-center">
                Save & Complete
              </button>
            </div>
          </div>
        )}

        {step === "done" && (
          <div className="bg-white rounded-2xl border p-8 text-center">
            <div className="text-5xl mb-4">✅</div>
            <h2 className="text-2xl font-bold mb-2">
              {currentIdx >= leads.length - 1 ? "All leads processed!" : "Call saved!"}
            </h2>
            <p className="text-slate-500 mb-6">
              {currentIdx >= leads.length - 1
                ? "Great work! You've processed all your leads."
                : `Saved for ${currentLead.name || "Unknown"}`}
            </p>
            <div className="flex gap-3 justify-center">
              {currentIdx < leads.length - 1 ? (
                <button onClick={nextLead} className="btn-primary">Next Lead →</button>
              ) : (
                <Link to="/leads/upload" className="btn-primary">Upload More Leads</Link>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}