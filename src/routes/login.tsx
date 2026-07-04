// Edge Pilot — Login / Signup Page
import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";

export const Route = createFileRoute("/login")({ component: LoginPage });

const API_BASE = "";

function LoginPage() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [token, setToken] = useState(localStorage.getItem("ep-token") || "");
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/signup";
      const body = mode === "login" ? { email, password } : { email, password, name };

      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok) { setError(data.error); setLoading(false); return; }

      localStorage.setItem("ep-token", data.session.token);
      localStorage.setItem("ep-user", JSON.stringify(data.user));
      setToken(data.session.token);
      navigate({ to: "/leads/upload" });
    } catch (e: any) {
      setError(e.message || "Connection failed");
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("ep-token");
    localStorage.removeItem("ep-user");
    setToken("");
  };

  if (token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8 text-center">
          <div className="text-4xl mb-4">✅</div>
          <h1 className="text-2xl font-bold mb-2">You're logged in!</h1>
          <p className="text-slate-500 mb-6">Ready to start closing deals?</p>
          <div className="flex gap-3 justify-center">
            <Link to="/leads/upload" className="btn-primary">Upload Leads</Link>
            <Link to="/dialer" className="btn-outline">Start Dialing</Link>
          </div>
          <button onClick={handleLogout} className="mt-6 text-sm text-slate-400 hover:text-red-500">Logout</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-brand-50 p-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <Link to="/" className="text-2xl font-bold">Edge<span className="text-brand-500">Pilot</span></Link>
          <p className="text-slate-500 mt-2">{mode === "login" ? "Welcome back" : "Create your account"}</p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8">
          <div className="flex mb-6 rounded-xl bg-slate-100 p-1">
            <button onClick={() => setMode("login")} className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${mode === "login" ? "bg-white shadow-sm" : "text-slate-500"}`}>Login</button>
            <button onClick={() => setMode("signup")} className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${mode === "signup" ? "bg-white shadow-sm" : "text-slate-500"}`}>Sign Up</button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "signup" && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Name</label>
                <input type="text" value={name} onChange={e => setName(e.target.value)} required className="w-full rounded-xl border px-4 py-2.5 text-sm focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none" placeholder="Your name" />
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} required className="w-full rounded-xl border px-4 py-2.5 text-sm focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none" placeholder="you@example.com" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} required minLength={8} className="w-full rounded-xl border px-4 py-2.5 text-sm focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none" placeholder="At least 8 characters" />
            </div>

            {error && <div className="bg-red-50 text-red-600 text-sm rounded-xl px-4 py-2">{error}</div>}

            <button type="submit" disabled={loading} className="btn-primary w-full justify-center">
              {loading ? "Loading..." : mode === "login" ? "Login" : "Create Account"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}