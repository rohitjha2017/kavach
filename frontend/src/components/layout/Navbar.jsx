
import React, { useState } from "react";

/* ---------- Search Icon ---------- */

const IconSearch = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
);

/* ---------- Navbar ---------- */

export default function Navbar({ onSearch = () => {} }) {
  const [query, setQuery] = useState("");

  const handleSearch = (e) => {
    e.preventDefault();

    if (query.trim()) {
      onSearch(query.trim());
    }
  };

  return (
    <header className="kv-nav">
      <style>{CSS}</style>

      <form
        className="kv-search"
        role="search"
        onSubmit={handleSearch}
      >
        <IconSearch />

        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search people, plates, evidence IDs"
          aria-label="Search people, plates, evidence IDs"
        />
      </form>

      <span className="kv-bottom-glow" aria-hidden="true" />
    </header>
  );
}

/* ---------- Styles ---------- */

const CSS = `
.kv-nav {
  position: sticky;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 64px;
  padding: 0 20px;
  background: #0b0b0c;
  border-bottom: 1px solid #1a1a1d;
  color: #e4e4e7;
  font-family: inherit;
  box-sizing: border-box;
  top: 0;
  z-index: 30;
}

.kv-bottom-glow {
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  height: 1px;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(255,255,255,0.18) 50%,
    transparent
  );
  pointer-events: none;
}

.kv-search {
  flex: 1;
  max-width: 720px;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 10px;
  height: 40px;
  padding: 0 14px;
  background: #121214;
  border: 1px solid #222226;
  border-radius: 10px;
  color: #71717a;
  transition: border-color .2s, background .2s;
  box-sizing: border-box;
}

.kv-search:focus-within {
  border-color: #3f3f46;
  background: #151517;
  color: #a1a1aa;
}

.kv-search svg {
  flex-shrink: 0;
}

.kv-search input {
  flex: 1;
  min-width: 0;
  background: none;
  border: 0;
  outline: none;
  color: #f4f4f5;
  font-size: 13px;
  font-family: inherit;
}

.kv-search input::placeholder {
  color: #52525b;
}

@media (max-width: 600px) {
  .kv-nav {
    padding: 0 12px;
  }

  .kv-search {
    max-width: 100%;
  }
}
`;
