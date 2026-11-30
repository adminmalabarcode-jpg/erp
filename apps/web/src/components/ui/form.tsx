"use client";

import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const control = "min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-ink placeholder:text-slate-400";

export function Field({ label, required, hint, children, className }: { label: string; required?: boolean; hint?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <label className={cn("flex flex-col gap-1.5 text-[13px] font-semibold", className)}>
      <span>
        {label} {required ? <span className="text-red-700">*</span> : null}
      </span>
      {children}
      {hint ? <span className="text-xs font-normal text-muted">{hint}</span> : null}
    </label>
  );
}

export function Input({ className, ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(control, className)} {...rest} />;
}

export function Select({ className, options, ...rest }: SelectHTMLAttributes<HTMLSelectElement> & { options: string[] }) {
  return (
    <select className={cn(control, "px-2.5", className)} {...rest}>
      {options.map((o) => (
        <option key={o}>{o}</option>
      ))}
    </select>
  );
}

export function Switch({ checked, onChange, label, accent = "brand" }: { checked: boolean; onChange: (v: boolean) => void; label: string; accent?: "brand" | "plat" }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        "flex h-7 w-12 flex-none items-center rounded-full p-0.5 transition-colors",
        checked ? (accent === "plat" ? "justify-end bg-plat-600" : "justify-end bg-brand-600") : "justify-start bg-slate-300",
      )}
    >
      <span className="h-6 w-6 rounded-full bg-white shadow-sm" />
    </button>
  );
}

export function SearchBox({ placeholder, className }: { placeholder: string; className?: string }) {
  return (
    <label className={cn("flex min-h-10 items-center gap-2 rounded-lg bg-slate-100 px-3 text-[13px] text-muted", className)}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <path d="M21 21l-4.3-4.3" />
      </svg>
      <input aria-label={placeholder} placeholder={placeholder} className="flex-1 bg-transparent text-ink outline-none" />
    </label>
  );
}
