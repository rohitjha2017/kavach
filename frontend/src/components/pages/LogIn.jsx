import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const inputClass =
  "w-full h-10 rounded-[10px] bg-[#141416] border border-[#222226] px-3 text-sm text-[#f4f4f5] placeholder:text-[#52525b] outline-none transition-colors focus:border-[#3f3f46] focus:bg-[#151517]";

const labelClass = "text-[11px] uppercase tracking-[0.12em] text-[#71717a]";

export default function LogIn() {
  const navigate = useNavigate();
  const [officerId, setOfficerId] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!officerId.trim() || !password) {
      setError("Enter your Officer ID and password.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      // TODO: replace with your real authentication call
      await new Promise((r) => setTimeout(r, 600));
      navigate("/");
    } catch {
      setError("Login failed. Check your credentials and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0b0c] text-[#e4e4e7] flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm">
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
          <h1 className="text-2xl font-bold text-[#fafafa]">Officer Login</h1>
          <p className="text-sm text-[#71717a] mt-1.5 mb-6">
            Access the Police Intelligence &amp; Incident Management System.
          </p>

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div className="space-y-2">
              <label htmlFor="officerId" className={labelClass}>Officer ID</label>
              <input
                id="officerId"
                type="text"
                autoComplete="username"
                value={officerId}
                onChange={(e) => setOfficerId(e.target.value)}
                placeholder="Enter your Officer ID"
                className={inputClass}
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="password" className={labelClass}>Password</label>
                <Link to="/forgot-password" className="text-xs text-[#a1a1aa] hover:text-[#f4f4f5]">
                  Forgot password?
                </Link>
              </div>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className={inputClass}
              />
            </div>

            <label className="flex items-center gap-2 text-sm text-[#a1a1aa] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="accent-[#f4f4f5] w-4 h-4"
              />
              Remember me
            </label>

            {error && (
              <p role="alert" className="text-sm text-[#f87171]">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-10 rounded-[10px] bg-[#f4f4f5] text-[#0b0b0c] text-sm font-semibold transition-colors hover:bg-white disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? "Signing in..." : "Secure Login"}
            </button>
          </form>

          <p className="text-sm text-[#71717a] text-center mt-6">
            New officer?{" "}
            <Link to="/register" className="text-[#f4f4f5] hover:underline">Register</Link>
          </p>
        </div>

        <p className="text-[11px] uppercase tracking-[0.12em] text-[#52525b] text-center mt-6">
          Authorized Personnel Only
        </p>
      </div>
    </div>
  );
}