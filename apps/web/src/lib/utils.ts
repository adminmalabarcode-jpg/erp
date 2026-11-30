import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** True for values that should be right-aligned in tables (amounts, quantities, percentages). */
export function isNumericCell(value: string): boolean {
  if (!/^[₹+\-−(\d]/.test(value)) return false;
  if (/^\d\d [A-Z]/.test(value)) return false; // "28 Nov"
  if (/^\d\d:\d\d/.test(value)) return false; // "09:14"
  if (/^\d+ [a-z]+ \d/.test(value)) return false;
  return true;
}

export const inr = (n: number) => "₹" + n.toLocaleString("en-IN");
