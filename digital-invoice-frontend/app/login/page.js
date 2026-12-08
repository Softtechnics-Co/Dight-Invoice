import { Suspense } from "react";
import LoginForm from "@/components/LoginForm";

export default function LoginPage() {
  return (
    <div className="min-h-screen flex">
      {/* Colorful brand panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-ledger-hero relative overflow-hidden flex-col justify-between p-12 text-white">
        <div className="absolute inset-0 opacity-20" style={{
          backgroundImage: "radial-gradient(circle at 20% 20%, white 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }} />
        <div className="relative">
          <p className="text-xs tracking-widest font-mono uppercase text-white/80">Digital Invoicing Software</p>
          {/* <h1 className="text-3xl font-serif mt-2">Soft Technix ERP</h1> */}
        </div>
        <div className="relative space-y-6">
          <h2 className="text-2xl font-serif leading-snug max-w-sm">
            Invoicing, inventory &amp; FBR digital invoicing — all in one place.
          </h2>
          <div className="flex gap-3">
            <div className="w-2.5 h-2.5 rounded-full bg-white" />
            <div className="w-2.5 h-2.5 rounded-full bg-white/40" />
            <div className="w-2.5 h-2.5 rounded-full bg-white/40" />
          </div>
        </div>
        <p className="relative text-xs text-white/70">© {new Date().getFullYear()} Created by Soft Technix</p>
      </div>

      {/* Form panel */}
      <div className="w-full lg:w-1/2 flex items-center justify-center px-6 py-12 bg-ledger-bg">
        <div className="w-full max-w-sm">
          <p className="lg:hidden text-xs tracking-wide text-ledger-accent font-mono text-center">digital invoice</p>
          <h1 className="text-2xl font-serif text-center mt-1 mb-1 text-ledger-ink">Welcome back</h1>
          <p className="text-sm text-gray-500 text-center mb-6 font-bold">AKBANI TEXTILE TRADING CO.</p>
          <Suspense fallback={null}>
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
