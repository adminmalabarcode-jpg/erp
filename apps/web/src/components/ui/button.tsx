import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "outline" | "ghost" | "danger" | "success" | "dark";
type Size = "sm" | "md" | "lg";

const VARIANT: Record<Variant, string> = {
  primary: "bg-brand-600 text-white hover:bg-brand-700 border border-brand-600",
  outline: "bg-white text-ink border border-slate-300 hover:bg-slate-50",
  ghost: "bg-transparent text-brand-700 hover:bg-brand-50 border border-transparent",
  danger: "bg-white text-red-700 border border-red-300 hover:bg-red-50",
  success: "bg-green-700 text-white border border-green-700 hover:bg-green-800",
  dark: "bg-ink text-white border border-ink hover:bg-slate-800",
};
const SIZE: Record<Size, string> = {
  sm: "min-h-9 px-3 text-xs",
  md: "min-h-11 px-4 text-sm",
  lg: "min-h-14 px-5 text-base",
};

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  href?: string | null;
  children: ReactNode;
};

/** Button that renders as a link when `href` is given (keyboard and screen-reader friendly either way). */
export function Button({ variant = "outline", size = "md", href, className, children, ...rest }: Props) {
  const cls = cn(
    "inline-flex items-center justify-center gap-2 rounded-lg font-semibold whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-60",
    VARIANT[variant],
    SIZE[size],
    className,
  );
  if (href) {
    return (
      <Link href={href} className={cls}>
        {children}
      </Link>
    );
  }
  return (
    <button type="button" className={cls} {...rest}>
      {children}
    </button>
  );
}
