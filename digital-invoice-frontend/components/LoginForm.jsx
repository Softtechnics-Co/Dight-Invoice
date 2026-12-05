"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { API_URL } from "@/lib/api";

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [form, setForm] = useState({ identifier: "", password: "" });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: form.identifier.trim(),
          password: form.password,
        }),
      });
      const result = await res.json();
      if (!res.ok || !result.success) throw new Error(result.error || "Login failed");

      router.push(searchParams.get("next") || "/");
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 bg-white border border-ledger-line p-7 rounded-lg shadow-[0_8px_30px_rgba(124,58,237,0.08)]"
    >
      <label className="block">
        <span className="text-xs font-medium text-gray-500">NTN / CNIC</span>
        <input
          type="text"
          required
          autoFocus
          inputMode="numeric"
          placeholder="NTN (7 digits) or CNIC (13 digits)"
          autoComplete="username"
          className="mt-1 w-full border border-ledger-line bg-white rounded-md px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ledger-accent/40 focus:border-ledger-accent transition"
          value={form.identifier}
          onChange={(e) => setForm({ ...form, identifier: e.target.value })}
        />
      </label>
      <label className="block">
        <span className="text-xs font-medium text-gray-500">Password</span>
        <input
          type="password"
          required
          autoComplete="current-password"
          className="mt-1 w-full border border-ledger-line bg-white rounded-md px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ledger-accent/40 focus:border-ledger-accent transition"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />
      </label>

      {error && (
        <p className="text-xs text-ledger-accent2 bg-ledger-accent2/10 rounded-md px-3 py-2">{error}</p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-ledger-hero text-white py-2.5 rounded-md text-sm font-medium hover:opacity-90 transition disabled:opacity-60 shadow-[0_4px_14px_rgba(124,58,237,0.35)]"
      >
        {loading ? "Logging in…" : "Log in"}
      </button>

      
    </form>
  );
}