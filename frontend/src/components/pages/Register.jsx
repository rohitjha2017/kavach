import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const RANKS = ["Constable", "Head Constable", "Sub-Inspector", "Inspector", "Other"];
const STATIONS = ["Lake Market PS", "Shyambazar PS", "Hare Street PS", "Bidhannagar PS"];

const inputClass =
  "w-full h-10 rounded-[10px] bg-[#141416] border border-[#222226] px-3 text-sm text-[#f4f4f5] placeholder:text-[#52525b] outline-none transition-colors focus:border-[#3f3f46] focus:bg-[#151517]";

const selectClass =
  "w-full h-10 rounded-[10px] bg-[#141416] border border-[#222226] px-3 text-sm text-[#f4f4f5] outline-none transition-colors focus:border-[#3f3f46]";

const labelClass = "text-[11px] uppercase tracking-[0.12em] text-[#71717a]";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: "",
    officerId: "",
    rank: RANKS[0],
    station: STATIONS[0],
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.officerId.trim() || !form.email.trim() || !form.password) {
      setError("Fill in all required fields.");
      return;
    }
    if (form.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      // TODO: replace with your real registration call
      await new Promise((r) => setTimeout(r, 600));
      navigate("/login");
    } catch {
      setError("Registration failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0b0c] text-[#e4e4e7] flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md">
        {/* Brand */}
        <div className="flex items-center gap-2.5 mb-8">
          <span className="w-9 h-9 rounded-lg bg-white flex items-center justify-center">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0b0b0c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Z" />
            </svg>
          </span>
          <span className="font-semibold tracking-[0.2em] text-[#f4f4f5]">KAVACH</span>
        </div>

        <div className="rounded-xl border border-[#222226] bg-[#0f0f11] p-7 shadow-[0_20px_40px_-12px_rgba(0,0,0,0.8)]">
          <h1 className="text-2xl font-bold text-[#fafafa]">Officer Registration</h1>
          <p className="text-sm text-[#71717a] mt-1.5 mb-6">
            Request access to the Police Intelligence &amp; Incident Management System.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="space-y-2">
              <label htmlFor="fullName" className={labelClass}>Full name</label>
              <input id="fullName" type="text" autoComplete="name" value={form.fullName}
                onChange={update("fullName")} placeholder="Enter your full name" className={inputClass} />
            </div>

            <div className="space-y-2">
              <label htmlFor="officerId" className={labelClass}>Officer ID</label>
              <input id="officerId" type="text" value={form.officerId}
                onChange={update("officerId")} placeholder="Enter your Officer ID" className={inputClass} />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <label htmlFor="rank" className={labelClass}>Rank</label>
                <select id="rank" value={form.rank} onChange={update("rank")} className={selectClass}>
                  {RANKS.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label htmlFor="station" className={labelClass}>Station</label>
                <select id="station" value={form.station} onChange={update("station")} className={selectClass}>
                  {STATIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="email" className={labelClass}>Official email</label>
              <input id="email" type="email" autoComplete="email" value={form.email}
                onChange={update("email")} placeholder="name@department.gov" className={inputClass} />
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className={labelClass}>Password</label>
              <input id="password" type="password" autoComplete="new-password" value={form.password}
                onChange={update("password")} placeholder="At least 8 characters" className={inputClass} />
            </div>

            <div className="space-y-2">
              <label htmlFor="confirmPassword" className={labelClass}>Confirm password</label>
              <input id="confirmPassword" type="password" autoComplete="new-password" value={form.confirmPassword}
                onChange={update("confirmPassword")} placeholder="Re-enter your password" className={inputClass} />
            </div>

            {error && <p role="alert" className="text-sm text-[#f87171]">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-10 rounded-[10px] bg-[#f4f4f5] text-[#0b0b0c] text-sm font-semibold transition-colors hover:bg-white disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? "Submitting..." : "Request access"}
            </button>
          </form>

          <p className="text-sm text-[#71717a] text-center mt-6">
            Already registered?{" "}
            <Link to="/login" className="text-[#f4f4f5] hover:underline">Log in</Link>
          </p>
        </div>

        <p className="text-[11px] uppercase tracking-[0.12em] text-[#52525b] text-center mt-6">
          Authorized Personnel Only
        </p>
      </div>
    </div>
  );
}